"use client";
import BotonEnviar from "@/components/BotonEnviar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cerrarSesion } from "@/app/login/actions";
import IconoUI from "@/components/IconoUI";
import SelectorTema from "@/components/SelectorTema";
import type { Contador, Contadores } from "@/lib/contadores";
import { iniciales } from "@/lib/format";
import { conFiltros, esActivo, EVENTO_MES, GRUPOS, LLAVE_MES, LLAVE_ZONA } from "@/lib/menu-admin";
import { mesActual } from "@/lib/panel";

/** Módulos visibles en la barra superior; el resto vive en "Más". */
const BARRA = ["/admin", "/admin/tickets", "/admin/preventivos", "/aperturas", "/admin/activos", "/admin/sucursales", "/admin/gastos"];
/** Accesos de la barra inferior en móvil. */
const MOVIL = ["/admin", "/admin/tickets", "/admin/activos", "/admin/gastos"];
const TODOS = GRUPOS.flatMap((g) => g.items);

function Cuenta({ c }: { c?: Contador }) {
  if (!c || c.n <= 0) return null;
  return <span className={`nav-n${c.alerta ? " alerta" : ""}`}>{c.n > 99 ? "99+" : c.n}</span>;
}

export default function AdminNav({ nombre, contadores, acciones }: { nombre: string; contadores: Contadores; acciones: ReactNode }) {
  const path = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [mes, setMes] = useState<string | null>(null);
  const [zona, setZona] = useState<string | null>(null);

  // Periodo y ámbito elegidos: los enlaces del menú los conservan.
  useEffect(() => {
    const leer = () => {
      try {
        const m = sessionStorage.getItem(LLAVE_MES);
        setMes(m && m !== mesActual() ? m : null);
        setZona(sessionStorage.getItem(LLAVE_ZONA));
      } catch { setMes(null); setZona(null); }
    };
    leer();
    window.addEventListener(EVENTO_MES, leer);
    return () => window.removeEventListener(EVENTO_MES, leer);
  }, []);
  const destino = (href: string) => conFiltros(href, mes, zona);

  useEffect(() => setAbierto(false), [path]);
  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [abierto]);

  const alternar = () => setAbierto((a) => !a);
  const fueraDeBarra = TODOS.filter((it) => !BARRA.includes(it.href));
  const fueraDeMovil = TODOS.filter((it) => !MOVIL.includes(it.href));
  const pendiente = (lista: typeof TODOS) => lista.some((it) => it.clave && (contadores[it.clave]?.n ?? 0) > 0);

  return (
    <>
      <header className="nav no-print">
        <div className="nav-in">
          <Link href="/admin" className="nav-logo">
            <span className="nav-teko">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mascota.webp" alt="" />
            </span>
            <b>Mantenimiento</b>
          </Link>

          <nav className="nav-links" aria-label="Módulos del panel">
            {BARRA.map((href) => {
              const it = TODOS.find((x) => x.href === href)!;
              return (
                <Link key={href} href={destino(href)} className="nav-a" aria-current={esActivo(it, path) ? "page" : undefined}>
                  {it.label}
                  <Cuenta c={it.clave ? contadores[it.clave] : undefined} />
                </Link>
              );
            })}
            <button type="button" className="nav-a" onClick={alternar} aria-expanded={abierto} aria-controls="nav-panel"
              aria-current={fueraDeBarra.some((it) => esActivo(it, path)) ? "page" : undefined}>
              Más
              {pendiente(fueraDeBarra) && <i className="nav-punto" aria-hidden="true" />}
            </button>
          </nav>

          <div className="nav-der">
            <div className="nav-acc">{acciones}</div>
            <button type="button" className="nav-avatar" onClick={alternar} aria-expanded={abierto} aria-controls="nav-panel" aria-label={`Menú y cuenta de ${nombre}`} title={nombre}>
              {iniciales(nombre)}
            </button>
          </div>
        </div>
      </header>

      {abierto && <div className="nav-velo no-print" onClick={() => setAbierto(false)} aria-hidden="true" />}

      <div id="nav-panel" className={`nav-panel no-print${abierto ? " abierto" : ""}`}>
        <nav className="nav-grupos" aria-label="Todos los módulos">
          {GRUPOS.map((g, i) => (
            <div key={g.titulo ?? i} className="nav-grupo">
              <span>{g.titulo ?? "Inicio"}</span>
              {g.items.map((it) => (
                <Link key={it.href} href={destino(it.href)} aria-current={esActivo(it, path) ? "page" : undefined} onClick={() => setAbierto(false)}>
                  {it.label}
                  <Cuenta c={it.clave ? contadores[it.clave] : undefined} />
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="nav-cuenta">
          <span><b>{nombre}</b><small>Administración</small></span>
          <Link href="/servicio" className="btn small">Mis hojas de servicio</Link>
          <SelectorTema className="btn small nav-tema-panel" />
          <form action={cerrarSesion}>
            <BotonEnviar type="submit" className="btn small">Salir</BotonEnviar>
          </form>
          <button type="button" className="ui-ibtn" onClick={() => setAbierto(false)} aria-label="Cerrar menú"><IconoUI nombre="cerrar" tam={20} /></button>
        </div>
      </div>

      {/* Barra inferior solo en móvil */}
      <nav className="ash-bnav no-print" aria-label="Accesos rápidos">
        {MOVIL.map((href) => {
          const it = TODOS.find((x) => x.href === href)!;
          const c = it.clave ? contadores[it.clave] : undefined;
          return (
            <Link key={href} href={destino(href)} aria-current={esActivo(it, path) ? "page" : undefined}>
              <IconoUI nombre={it.icono} className="ash-i" />
              <span>{it.label}</span>
              {c && c.n > 0 && <i className={c.alerta ? "alerta" : undefined} aria-label={`${c.n} pendientes`}>{c.n > 99 ? "99+" : c.n}</i>}
            </Link>
          );
        })}
        <button type="button" onClick={alternar} aria-current={fueraDeMovil.some((it) => esActivo(it, path)) ? "page" : undefined} aria-controls="nav-panel" aria-expanded={abierto}>
          <IconoUI nombre="menu" className="ash-i" />
          <span>Más</span>
          {pendiente(fueraDeMovil) && <i className="punto" aria-hidden="true" />}
        </button>
      </nav>
    </>
  );
}
