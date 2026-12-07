import Header from "@/components/Header";
import DetalleFactura from "@/components/DetalleFactura";
import SelectorMes from "@/components/SelectorMes";
import GraficaMensual from "@/components/GraficaMensual";
import TekoVacio from "@/components/TekoVacio";
import { BarrasH, corto } from "@/components/Graficas";
import { Estado } from "@/components/Insignias";
import { requireDireccion } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { leerAjustes, todas } from "@/lib/datos";
import { porFactura } from "@/lib/facturas";
import { atencionDelMes } from "@/lib/atencion";
import { mxn } from "@/lib/format";
import { diasEntre, fCorta, hoy, mesActual, mesCorto, mesValido, nombreMes, rangoFechas, rangoISO, recomendacion, sumarMeses } from "@/lib/panel";
import type { Activo, Gasto, GastoV } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dirección · Pasteko Mantenimiento" };

type HojaMin = { creada: string; tecnico_id: string | null };
type Quien = { id: string; rol: string; tipo_tecnico: string | null };

const suma = (l: { monto: number }[]) => l.reduce((s, x) => s + Number(x.monto), 0);
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
const mayuscula = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
/** Mes (YYYY-MM) en hora del centro de México, igual que rangoISO. */
const mesDe = (iso: string) => new Date(Date.parse(iso) - 6 * 3600e3).toISOString().slice(0, 7);
const agrupa = <T,>(l: T[], clave: (x: T) => string, valor: (x: T) => number) => {
  const m = new Map<string, number>();
  l.forEach((x) => m.set(clave(x), (m.get(clave(x)) ?? 0) + valor(x)));
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
};

function Tarjeta({ id, titulo, sub, className = "", children }: { id: string; titulo: string; sub?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`dcard ${className}`} aria-labelledby={id}>
      <header><div><h3 id={id}>{titulo}</h3>{sub && <p>{sub}</p>}</div></header>
      {children}
    </section>
  );
}

/** Tablero de dirección: solo consulta. Ningún enlace lleva al panel de administración. */
export default async function Direccion({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const { perfil } = await requireDireccion();
  const { mes: mesParam } = await searchParams;
  const h = hoy(), mesHoy = mesActual();
  const mes = mesValido(mesParam) > mesHoy ? mesHoy : mesValido(mesParam);
  const esActual = mes === mesHoy;
  const anterior = sumarMeses(mes, -1);
  const meses12 = Array.from({ length: 12 }, (_, i) => sumarMeses(mes, i - 11));
  const meses6 = meses12.slice(6);
  const [, fin] = rangoFechas(mes);
  const supabase = await createClient();

  const [ajustes, gastos, pend, deEquipos, hojas, facturas, { data: per, error: ePer }, { data: act, error: eAct }] = await Promise.all([
    leerAjustes(supabase),
    todas<GastoV>((a, b) => supabase.from("v_gastos").select("fecha, categoria, monto, sucursal").gte("fecha", `${meses12[0]}-01`).lt("fecha", fin).order("fecha").order("origen").order("ref").range(a, b)),
    todas<GastoV>((a, b) => supabase.from("v_gastos").select("*").eq("pagado", false).order("fecha").order("origen").order("ref").range(a, b)),
    todas<GastoV>((a, b) => supabase.from("v_gastos").select("activo_id, monto").not("activo_id", "is", null).order("fecha").order("origen").order("ref").range(a, b)),
    todas<HojaMin>((a, b) => supabase.from("hojas_servicio").select("creada, tecnico_id").gte("creada", rangoISO(meses6[0])[0]).lt("creada", rangoISO(mes)[1]).order("creada").order("id").range(a, b)),
    todas<Gasto>((a, b) => supabase.from("gastos").select("id, fecha, factura_uuid, factura_path").gte("fecha", `${meses6[0]}-01`).lt("fecha", fin).order("fecha").order("id").range(a, b)),
    supabase.from("perfiles").select("id, rol, tipo_tecnico"),
    supabase.from("activos").select("*, sucursales(nombre)").eq("activo", true),
  ]);
  const fallo = gastos.error || pend.error || deEquipos.error || hojas.error || facturas.error || !!ePer || !!eAct;

  // ---------- Gasto ----------
  const porMes = new Map(agrupa(gastos.filas, (x) => x.fecha.slice(0, 7), (x) => Number(x.monto)));
  const delMes = gastos.filas.filter((x) => x.fecha.slice(0, 7) === mes);
  const total = suma(delMes);
  const totalAnt = porMes.get(anterior) ?? 0;
  const cambio = totalAnt ? ((total - totalAnt) / totalAnt) * 100 : null;
  const categorias = agrupa(delMes, (x) => x.categoria || "Otros", (x) => Number(x.monto));
  const tiendas = agrupa(delMes.filter((x) => x.sucursal), (x) => x.sucursal!, (x) => Number(x.monto)).slice(0, 5);

  // ---------- Presupuesto ----------
  const presupuesto = ajustes.presupuesto_mensual;
  const diasMes = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).getUTCDate();
  // Con menos de medio mes, extender el ritmo diario exagera el cierre: se muestra lo que queda.
  const proyeccion = esActual && Number(h.slice(8)) >= 15 ? (total / Number(h.slice(8))) * diasMes : null;
  const pctPres = presupuesto ? (total / presupuesto) * 100 : 0;

  // ---------- Personal interno y externo ----------
  const externos = new Set(((per ?? []) as Quien[]).filter((p) => p.rol === "tecnico" && p.tipo_tecnico === "proveedor").map((p) => p.id));
  const conMes = hojas.filas.map((x) => ({ mes: mesDe(x.creada), tecnico_id: x.tecnico_id }));
  const atencion = meses6.map((m) => atencionDelMes(m, conMes, externos, facturas.filas));
  const hoyAt = atencion[atencion.length - 1];
  const atendidos = hoyAt.interno + hoyAt.externo;
  const pctInterno = atendidos ? Math.round((hoyAt.interno / atendidos) * 100) : 0;
  const maxAt = Math.max(1, ...atencion.map((a) => a.interno + a.externo));

  // ---------- Pagos pendientes (de todos los meses) ----------
  const pendientes = porFactura(pend.filas);
  const montoPend = suma(pendientes);
  const enTramite = pendientes.filter((x) => x.solicitado_pago);
  const viejos = pendientes.filter((x) => diasEntre(x.fecha, h) > 30);

  // ---------- Equipos que conviene reemplazar ----------
  const acumulado = new Map(agrupa(deEquipos.filas, (x) => x.activo_id!, (x) => Number(x.monto)));
  const reemplazo = ((act ?? []) as (Activo & { sucursales: { nombre: string } | null })[])
    .map((x) => ({ x, gastado: acumulado.get(x.id) ?? 0, rec: recomendacion(x, acumulado.get(x.id) ?? 0, h) }))
    .filter((e) => e.rec.clase === "bad").sort((a, b) => b.gastado - a.gastado).slice(0, 6);

  const items = perfil.rol === "admin" ? [{ href: "/direccion", label: "Tablero", activo: true }, { href: "/admin", label: "Panel" }] : [];

  return (
    <>
      <Header items={items} salir usuario={perfil.nombre} nota="Solo consulta" />
      <main className="wrap dash rz">
        <header className="dir-cab">
          <p className="rz-hero-mes">{mayuscula(nombreMes(mes))}</p>
          <SelectorMes mes={mes} mesHoy={mesHoy} zona={null} base="/direccion" />
          <h1 className="num">{gastos.error ? "—" : mxn(total)}<span>{esActual ? "gastados en lo que va del mes." : "gastados en el mes."}</span></h1>
        </header>

        {fallo && <p className="note bad" role="alert">Algunos datos no se pudieron cargar y las cifras pueden estar incompletas. Vuelve a cargar la página.</p>}

        <div className="rz-cifras">
          <div className="rz-cifra">
            <span className="rz-cifra-h">Contra {mesCorto(anterior)}</span>
            <b className="num">{cambio === null ? "—" : `${cambio > 0 ? "+" : ""}${cambio.toFixed(0)}%`}</b>
            <span className="rz-cifra-s">{totalAnt ? `${mxn(totalAnt)} el mes anterior` : "Sin gasto el mes anterior"}</span>
          </div>
          <div className="rz-cifra">
            <span className="rz-cifra-h">Presupuesto usado</span>
            <b className="num">{presupuesto ? `${pctPres.toFixed(0)}%` : "—"}</b>
            <span className="rz-cifra-s">
              {proyeccion !== null ? <>A este ritmo cierra en <b className={proyeccion > presupuesto ? "rz-mal" : undefined}>{mxn(proyeccion)}</b> de {mxn(presupuesto)}</>
                : total > presupuesto ? <><b className="rz-mal">{mxn(total - presupuesto)} arriba</b> de {mxn(presupuesto)}</>
                : esActual ? `Quedan ${mxn(presupuesto - total)} de ${mxn(presupuesto)}` : `de ${mxn(presupuesto)}`}
            </span>
          </div>
          <div className="rz-cifra">
            <span className="rz-cifra-h">Mantenimientos del mes</span>
            <b className="num">{atendidos}</b>
            <span className="rz-cifra-s">{plural(hoyAt.interno, "interno", "internos")} · {plural(hoyAt.externo, "externo", "externos")}</span>
          </div>
          <div className="rz-cifra">
            <span className="rz-cifra-h">Pendiente por pagar</span>
            <b className="num" title={mxn(montoPend)}>{corto(montoPend)}</b>
            <span className="rz-cifra-s">{plural(pendientes.length, "pago", "pagos")}{viejos.length ? <> · <b className="rz-mal">{viejos.length} con más de 30 días</b></> : null}</span>
          </div>
        </div>

        <div className="rz-grid">
          <Tarjeta id="dir-cat" titulo="Gasto por categoría" sub={mayuscula(nombreMes(mes))}>
            {categorias.length ? (
              <BarrasH descripcion={`Gasto por categoría en ${nombreMes(mes)}`}
                datos={categorias.map(([c, v]) => ({ etiqueta: c, valor: v, texto: mxn(v), detalle: `${total ? Math.round((v / total) * 100) : 0}% del mes` }))} />
            ) : <TekoVacio titulo="Sin gastos este mes">Elige otro mes arriba.</TekoVacio>}
          </Tarjeta>

          <Tarjeta id="dir-quien" titulo="Quién atiende" sub="Interno: hojas de servicio. Externo: facturas subidas y hojas de proveedores">
            <div className="dir-reparto" role="img" aria-label={`${hoyAt.interno} internos y ${hoyAt.externo} externos en ${nombreMes(mes)}`}>
              <span><i className="int" />Interno <b className="num">{hoyAt.interno}</b>{atendidos ? <small>{pctInterno}%</small> : null}</span>
              <span><i className="ext" />Externo <b className="num">{hoyAt.externo}</b>{atendidos ? <small>{100 - pctInterno}%</small> : null}</span>
            </div>
            <div className="dir-cols" aria-hidden="true">
              {atencion.map((a) => (
                <div key={a.mes} className={a.mes === mes ? "actual" : undefined} title={`${mesCorto(a.mes)}: ${a.interno} internos, ${a.externo} externos`}>
                  <span className="num">{a.interno + a.externo || "—"}</span>
                  <i className="ext" style={{ height: `${(a.externo / maxAt) * 100}%` }} />
                  <i className="int" style={{ height: `${(a.interno / maxAt) * 100}%` }} />
                  <small>{mesCorto(a.mes)}</small>
                </div>
              ))}
            </div>
          </Tarjeta>
        </div>

        <Tarjeta id="dir-hist" titulo="Histórico de gasto mensual" sub="Últimos 12 meses contra el presupuesto" className="dir-hist">
          <GraficaMensual presupuesto={presupuesto} datos={meses12.map((m) => ({ etiqueta: mesCorto(m), valor: porMes.get(m) ?? 0, actual: m === mes, parcial: m === mesHoy }))} />
          <details className="dir-cifras">
            <summary>Ver las cifras</summary>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Mes</th><th className="r">Gasto</th><th className="r">Contra presupuesto</th></tr></thead>
                <tbody>
                  {[...meses12].reverse().map((m) => {
                    const v = porMes.get(m) ?? 0;
                    return <tr key={m}><td>{mayuscula(nombreMes(m))}</td><td className="r num">{mxn(v)}</td><td className="r num">{presupuesto ? `${Math.round((v / presupuesto) * 100)}%` : "—"}</td></tr>;
                  })}
                </tbody>
              </table>
            </div>
          </details>
        </Tarjeta>

        <Tarjeta id="dir-pend" titulo="Facturas y pagos pendientes" sub="Todo lo que aún no se paga, de todos los meses, del más antiguo al más reciente">
          {pendientes.length ? (
            <>
              <div className="dir-etapas">
                <span>Por pasar a pago <b className="num">{mxn(montoPend - suma(enTramite))}</b></span>
                <span>En trámite <b className="num">{mxn(suma(enTramite))}</b></span>
                <span>Total <b className="num">{mxn(montoPend)}</b></span>
              </div>
              <div className="tbl-wrap">
                <table className="tbl-cards">
                  <thead><tr><th>A quién</th><th>Concepto</th><th>Fecha</th><th>Estado</th><th className="r">Monto</th></tr></thead>
                  <tbody>
                    {pendientes.map((x) => (
                      <tr key={`${x.origen}-${x.ref}`}>
                        <td>
                          <b>{x.beneficiario ?? "Sin proveedor"}</b>
                          <DetalleFactura titulo={x.beneficiario ?? "Sin proveedor"} concepto={x.concepto}
                            partes={x.partes?.map((p) => ({ concepto: p.concepto, monto: mxn(Number(p.monto)) }))}
                            datos={[
                              ...(x.factura_ref ? [["Factura", x.factura_ref] as [string, string]] : []),
                              ["Sucursal", x.sucursal ?? "General"], ["Fecha", fCorta(x.fecha)], ["Monto", mxn(Number(x.monto))],
                            ]} />
                        </td>
                        <td data-label="Concepto">{x.concepto}<small className="dir-sub">{[x.factura_ref && !x.partes ? x.factura_ref : null, x.sucursal].filter(Boolean).join(" · ")}</small></td>
                        <td data-label="Fecha" className="num">{fCorta(x.fecha)}<small className="dir-sub">{plural(Math.max(0, diasEntre(x.fecha, h)), "día", "días")}</small></td>
                        <td data-label="Estado"><Estado tono={x.solicitado_pago ? "info" : diasEntre(x.fecha, h) > 30 ? "bad" : "warn"}>{x.solicitado_pago ? "En trámite" : "Por pasar a pago"}</Estado></td>
                        <td data-label="Monto" className="r num dir-monto">{mxn(Number(x.monto))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : <TekoVacio titulo="Todo pagado">No hay facturas ni trabajos pendientes de pago.</TekoVacio>}
        </Tarjeta>

        <h2 className="srv-h2">Dónde se va el dinero</h2>
        <div className="rz-grid">
          <Tarjeta id="dir-tiendas" titulo="Tiendas que más cuestan" sub={mayuscula(nombreMes(mes))}>
            {tiendas.length ? (
              <BarrasH descripcion={`Tiendas con más gasto en ${nombreMes(mes)}`} datos={tiendas.map(([n, v]) => ({ etiqueta: n, valor: v, texto: mxn(v) }))} />
            ) : <TekoVacio titulo="Sin gastos por tienda">Elige otro mes arriba.</TekoVacio>}
          </Tarjeta>
          <Tarjeta id="dir-reemp" titulo="Equipos que conviene reemplazar" sub="Por lo gastado en reparaciones o por su antigüedad">
            {reemplazo.length ? (
              <ul className="dir-equipos">
                {reemplazo.map(({ x, gastado }) => (
                  <li key={x.id}>
                    <span><b>{x.equipo}</b><small>{x.sucursales?.nombre ?? "—"} · {x.id}</small></span>
                    <span className="num"><b>{mxn(gastado)}</b><small>{Number(x.costo) > 0 ? `costó ${mxn(Number(x.costo))}` : "sin costo capturado"}</small></span>
                  </li>
                ))}
              </ul>
            ) : <TekoVacio titulo="Ninguno por ahora">Aquí aparecen los equipos cuya reparación ya no conviene.</TekoVacio>}
          </Tarjeta>
        </div>
      </main>
    </>
  );
}
