"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import IconoUI from "@/components/IconoUI";
import { iniciarCarga } from "@/components/BarraProgreso";
import { MESES_LARGOS, sumarMeses } from "@/lib/panel";

/** Selector de mes tipo segmented: tres meses a la vista, flecha hacia atrás y calendario. Conserva ?mes= y ?zona=. */
export default function SelectorMes({ mes, mesHoy, zona, base = "/admin" }: { mes: string; mesHoy: string; zona: string | null; base?: string }) {
  const router = useRouter();
  const href = (m: string) => {
    const q = new URLSearchParams({ ...(m >= mesHoy ? {} : { mes: m }), ...(zona ? { zona } : {}) }).toString();
    return q ? `${base}?${q}` : base;
  };
  const fin = sumarMeses(mes, 1) > mesHoy ? mesHoy : sumarMeses(mes, 1);
  const meses = [sumarMeses(fin, -2), sumarMeses(fin, -1), fin];
  const nombre = (m: string) => {
    const n = MESES_LARGOS[Number(m.slice(5)) - 1];
    return `${n[0].toUpperCase()}${n.slice(1)}${m.slice(0, 4) === mesHoy.slice(0, 4) ? "" : ` ${m.slice(2, 4)}`}`;
  };
  return (
    <nav className="seg rz-mes" aria-label="Mes">
      <Link href={href(sumarMeses(mes, -1))} aria-label="Mes anterior"><IconoUI nombre="izquierda" tam={16} grosor={2.2} /></Link>
      {meses.map((m) => (
        <Link key={m} href={href(m)} aria-current={m === mes ? "page" : undefined}>{nombre(m)}</Link>
      ))}
      <label className="rz-mes-otro" title="Elegir otro mes">
        <IconoUI nombre="preventivos" tam={16} />
        <input type="month" value={mes} max={mesHoy} aria-label="Elegir otro mes"
          onChange={(e) => { if (/^\d{4}-\d{2}$/.test(e.target.value)) { iniciarCarga(); router.push(href(e.target.value)); } }} />
      </label>
    </nav>
  );
}
