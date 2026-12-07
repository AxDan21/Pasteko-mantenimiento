import BotonEnviar from "@/components/BotonEnviar";
import Link from "next/link";
import { cerrarSesion } from "@/app/login/actions";
import SelectorTema from "@/components/SelectorTema";
import { iniciales } from "@/lib/format";

type Item = { href: string; label: string; activo?: boolean };

/** Barra superior translúcida de las áreas públicas y de campo. `usuario` muestra sus iniciales. */
export default function Header({ items = [], salir = false, usuario, nota }: { items?: Item[]; salir?: boolean; usuario?: string; nota?: string }) {
  return (
    <header className="nav no-print">
      <div className="nav-in">
        <Link href="/" className="nav-logo">
          <span className="nav-teko">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mascota.webp" alt="" />
          </span>
          <b>Mantenimiento</b>
        </Link>
        {items.length > 0 && (
          <nav className="nav-links libre" aria-label="Principal">
            {items.map((i) => (
              <Link key={i.href} href={i.href} className="nav-a" aria-current={i.activo ? "page" : undefined}>{i.label}</Link>
            ))}
          </nav>
        )}
        <div className="nav-der">
          {nota && <span className="nav-nota">{nota}</span>}
          <SelectorTema />
          {salir && (
            <form action={cerrarSesion}>
              <BotonEnviar type="submit" className="nav-a">Salir</BotonEnviar>
            </form>
          )}
          {usuario && <span className="nav-avatar" role="img" aria-label={usuario} title={usuario}>{iniciales(usuario)}</span>}
        </div>
      </div>
    </header>
  );
}
