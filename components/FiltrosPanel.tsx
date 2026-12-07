"use client";
import { iniciarCarga } from "@/components/BarraProgreso";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import IconoUI from "@/components/IconoUI";
import { CON_PERIODO, CON_ZONA, EVENTO_MES, LLAVE_MES, LLAVE_ZONA } from "@/lib/menu-admin";
import { mesActual, nombreMes, sumarMeses } from "@/lib/panel";

/**
 * Periodo y ámbito (zona) compartidos entre módulos, debajo de la barra superior.
 * En el Resumen el mes se elige en el encabezado de la página (SelectorMes).
 */
export default function FiltrosPanel({ zonas = [] }: { zonas?: string[] }) {
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const conPeriodo = CON_PERIODO.includes(path);
  const conMes = conPeriodo && path !== "/admin";
  const conZona = CON_ZONA.includes(path) && zonas.length > 1;
  const hoyMes = mesActual();
  const mesUrl = params.get("mes");
  const mes = mesUrl && /^\d{4}-\d{2}$/.test(mesUrl) && mesUrl <= hoyMes ? mesUrl : hoyMes;
  const zonaUrl = params.get("zona");
  const zona = zonaUrl && zonas.includes(zonaUrl) ? zonaUrl : "";

  // La URL es la que manda; el periodo y el ámbito se recuerdan para los demás módulos que los usan.
  useEffect(() => {
    if (!conPeriodo) return;
    try {
      if (mes === hoyMes) sessionStorage.removeItem(LLAVE_MES);
      else sessionStorage.setItem(LLAVE_MES, mes);
      window.dispatchEvent(new Event(EVENTO_MES));
    } catch { /* sin almacenamiento: el periodo solo vive en la URL */ }
  }, [conPeriodo, mes, hoyMes]);
  useEffect(() => {
    if (!CON_ZONA.includes(path)) return;
    try {
      if (zona) sessionStorage.setItem(LLAVE_ZONA, zona);
      else sessionStorage.removeItem(LLAVE_ZONA);
      window.dispatchEvent(new Event(EVENTO_MES));
    } catch { /* sin almacenamiento: el ámbito solo vive en la URL */ }
  }, [path, zona]);

  const irZona = (z: string) => {
    const q = new URLSearchParams(params.toString());
    if (z) q.set("zona", z); else q.delete("zona");
    const s = q.toString();
    iniciarCarga(); router.push(s ? `${path}?${s}` : path);
  };

  const irMes = (m: string) => {
    if (!/^\d{4}-\d{2}$/.test(m)) return;
    const q = new URLSearchParams(params.toString());
    if (m >= hoyMes) q.delete("mes"); else q.set("mes", m);
    const s = q.toString();
    iniciarCarga(); router.push(s ? `${path}?${s}` : path);
  };

  if (!conMes && !conZona) return null;
  return (
    <div className="wrap bp-filtros no-print">
        {conMes && (
          <div className="bp-mes" role="group" aria-label="Periodo">
            <button type="button" onClick={() => irMes(sumarMeses(mes, -1))} aria-label="Mes anterior"><IconoUI nombre="izquierda" tam={18} grosor={2.2} /></button>
            <label>
              <span className="bp-mes-n">{nombreMes(mes)}</span>
              <small>{mes === hoyMes ? "Mes en curso" : "Mes cerrado"}</small>
              <input type="month" value={mes} max={hoyMes} onChange={(e) => irMes(e.target.value)} aria-label="Elegir mes" />
            </label>
            <button type="button" onClick={() => irMes(sumarMeses(mes, 1))} disabled={mes >= hoyMes} aria-label="Mes siguiente"><IconoUI nombre="derecha" tam={18} grosor={2.2} /></button>
            {mes !== hoyMes && <button type="button" className="bp-hoy" onClick={() => irMes(hoyMes)}>Ir a hoy</button>}
          </div>
        )}
        {conZona && (
          <label className={`bp-ambito${zona ? " activo" : ""}`}>
            <IconoUI nombre="sucursales" tam={16} />
            <span className="sr-only">Ámbito</span>
            <select value={zona} onChange={(e) => irZona(e.target.value)}>
              <option value="">Todas las zonas</option>
              {zonas.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </label>
        )}
    </div>
  );
}
