"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export const EVENTO_CARGA = "pk-carga";
/** Avisa que empieza una navegación. Úsalo antes de un router.push (los enlaces se detectan solos). */
export const iniciarCarga = (destino?: string) =>
  window.dispatchEvent(new CustomEvent(EVENTO_CARGA, { detail: destino && new URL(destino, location.href).pathname }));

/** Línea de progreso bajo el borde superior mientras llega la siguiente pantalla (filtros, meses, enlaces). */
export default function BarraProgreso() {
  const ruta = `${usePathname()}?${useSearchParams()}`;
  const [activa, setActiva] = useState(false);

  useEffect(() => setActiva(false), [ruta]);

  useEffect(() => {
    const empezar = () => setActiva(true);
    const clic = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      // Fuera de la app, descargas (CSV) y anclas de la misma pantalla no cargan nada nuevo.
      if (u.origin !== location.origin || u.pathname.startsWith("/admin/exportar")) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      iniciarCarga(a.href);
    };
    document.addEventListener("click", clic, true);
    window.addEventListener(EVENTO_CARGA, empezar);
    return () => { document.removeEventListener("click", clic, true); window.removeEventListener(EVENTO_CARGA, empezar); };
  }, []);

  // Red de seguridad: si la navegación se cancela, la barra no se queda para siempre.
  useEffect(() => {
    if (!activa) return;
    const t = setTimeout(() => setActiva(false), 15000);
    return () => clearTimeout(t);
  }, [activa]);

  return activa ? <div className="progreso no-print" role="progressbar" aria-label="Cargando" /> : null;
}
