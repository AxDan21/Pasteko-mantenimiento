import type { GastoV } from "@/lib/types";

export type FilaPago = GastoV & { partes?: GastoV[] };

/** Junta en un solo renglón los conceptos que vienen de la misma factura (se pagan juntos). */
export function porFactura(lista: GastoV[]): FilaPago[] {
  const out: FilaPago[] = [];
  const grupos = new Map<string, FilaPago>();
  for (const x of lista) {
    const u = x.origen === "gasto" ? x.factura_uuid : null;
    if (!u) { out.push(x); continue; }
    const g = grupos.get(u);
    if (!g) {
      const nuevo: FilaPago = { ...x, partes: [x] };
      grupos.set(u, nuevo);
      out.push(nuevo);
    } else {
      g.partes!.push(x);
      g.monto = Number(g.monto) + Number(x.monto);
    }
  }
  for (const g of grupos.values()) {
    if (g.partes!.length > 1) {
      g.concepto = `${g.factura_ref ?? "Factura"} · ${g.partes!.length} conceptos`;
      g.categoria = Array.from(new Set(g.partes!.map((p) => p.categoria))).join(", ");
    } else delete g.partes;
  }
  return out;
}
