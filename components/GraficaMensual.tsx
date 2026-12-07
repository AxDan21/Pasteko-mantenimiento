import { corto } from "@/components/Graficas";
import { mxn } from "@/lib/format";

/** Columnas de gasto mensual: grises, el mes elegido en naranja, con la línea de presupuesto. */
export default function GraficaMensual({ datos, presupuesto }: { datos: { etiqueta: string; valor: number; actual?: boolean; parcial?: boolean }[]; presupuesto: number }) {
  const max = Math.max(presupuesto, ...datos.map((d) => d.valor), 1) * 1.08;
  return (
    <div>
      <div className="gm" role="img" aria-label={`Gasto de ${datos.length} meses: ${datos.map((d) => `${d.etiqueta} ${mxn(d.valor)}`).join(", ")}. Presupuesto ${mxn(presupuesto)}.`}>
        <div className="gm-plano" aria-hidden="true">
          {presupuesto > 0 && <i className="gm-meta" style={{ bottom: `${(presupuesto / max) * 100}%` }} />}
          {datos.map((d, i) => (
            <div key={d.etiqueta + i} className={`gm-col${d.actual ? " actual" : ""}${presupuesto > 0 && d.valor > presupuesto ? " excede" : ""}`} title={`${d.etiqueta}: ${mxn(d.valor)}${d.parcial ? " (mes en curso)" : ""}`}>
              <span>{d.valor > 0 ? corto(d.valor) : "—"}</span>
              <i style={{ height: `${(d.valor / max) * 100}%`, animationDelay: `${i * 0.06}s` }} />
            </div>
          ))}
        </div>
        <div className="gm-ejes" aria-hidden="true">
          {datos.map((d, i) => <span key={d.etiqueta + i} className={d.actual ? "actual" : undefined}>{d.etiqueta}</span>)}
        </div>
      </div>
      <p className="gm-nota"><i aria-hidden="true" />Presupuesto {mxn(presupuesto)}{datos.some((d) => presupuesto > 0 && d.valor > presupuesto) ? " · en magenta, los meses que lo rebasan" : ""}</p>
    </div>
  );
}
