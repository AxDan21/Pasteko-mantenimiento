import type { EstadoTicket } from "@/lib/tickets";

const PASOS = ["Reportado", "Asignado", "En camino", "Resuelto"];

/** Avance del reporte en cuatro barras delgadas. */
export default function AvanceTicket({ estado }: { estado: EstadoTicket }) {
  const paso = estado === "abierto" ? 0 : estado === "asignado" ? 1 : estado === "en_proceso" ? 2 : 3;
  return (
    <ol className={`avance${estado === "cancelado" ? " cancelado" : ""}`} aria-label="Etapa del reporte">
      {PASOS.map((p, i) => (
        <li key={p} className={i <= paso ? "hecho" : undefined} aria-current={i === paso ? "step" : undefined}>
          {i === 3 && estado === "cancelado" ? "Cancelado" : p}
        </li>
      ))}
    </ol>
  );
}
