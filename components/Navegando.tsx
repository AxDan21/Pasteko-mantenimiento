"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EVENTO_CARGA } from "@/components/BarraProgreso";
import { EsqueletoLista, EsqueletoPanelAdmin, EsqueletoResumen } from "@/components/Esqueleto";

/**
 * Esqueleto al cambiar de módulo dentro del panel (el CSS oculta la pantalla anterior).
 * No usamos loading.tsx aquí: en esta versión de Next traba la navegación que solo cambia filtros o ?sel=.
 */
export default function Navegando() {
  const path = usePathname();
  const [destino, setDestino] = useState<string | null>(null);

  useEffect(() => setDestino(null), [path]);
  useEffect(() => {
    const ir = (e: Event) => {
      const d = (e as CustomEvent<string | undefined>).detail;
      if (d && d !== location.pathname) setDestino(d);
    };
    window.addEventListener(EVENTO_CARGA, ir);
    return () => window.removeEventListener(EVENTO_CARGA, ir);
  }, []);
  useEffect(() => {
    if (!destino) return;
    const t = setTimeout(() => setDestino(null), 15000);
    return () => clearTimeout(t);
  }, [destino]);

  if (!destino) return null;
  if (destino === "/admin") return <EsqueletoResumen />;
  return /^\/admin\/(tickets|hojas)/.test(destino) ? <EsqueletoLista /> : <EsqueletoPanelAdmin />;
}
