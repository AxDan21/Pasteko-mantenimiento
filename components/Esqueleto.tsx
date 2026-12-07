import type { CSSProperties, ReactNode } from "react";

/** Bloque gris que ocupa el lugar del contenido mientras llega. */
const S = ({ h, w, r, style }: { h: number; w?: number | string; r?: number; style?: CSSProperties }) => (
  <span className="sk" style={{ height: h, width: w ?? "100%", borderRadius: r, ...style }} />
);

function Marco({ children, className = "wrap", barra = false }: { children: ReactNode; className?: string; barra?: boolean }) {
  return (
    <>
      {/* Las pantallas fuera del panel dibujan su propia barra superior: aquí va su hueco. */}
      {barra && <div className="nav" aria-hidden="true"><div className="nav-in"><S h={24} w={160} /></div></div>}
      <main className={`${className} sk-main`} aria-busy="true">
        <span className="sr-only" role="status">Cargando…</span>
        {children}
      </main>
    </>
  );
}

const Titulo = () => (
  <div className="sk-titulo"><S h={44} w="min(260px, 70%)" /><S h={16} w="min(460px, 90%)" /></div>
);
const Cifras = () => (
  <div className="sk-cifras">{[0, 1, 2, 3].map((i) => <S key={i} h={130} r={22} />)}</div>
);
const Filas = ({ n = 5 }: { n?: number }) => (
  <div className="card sk-lista">
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="sk-fila">
        <S h={44} w={44} r={12} />
        <span><S h={15} w="55%" /><S h={12} w="35%" /></span>
        <S h={22} w={72} r={999} />
      </div>
    ))}
  </div>
);

/** Pantalla genérica del panel: título, cifras y lista. */
export const EsqueletoPanelAdmin = () => <Marco><Titulo /><Cifras /><Filas /></Marco>;

export const EsqueletoResumen = () => (
  <Marco className="wrap dash rz">
    <div className="rz-hero">
      <div className="sk-titulo"><S h={18} w={140} /><S h={44} w="min(360px, 100%)" r={999} /><S h={52} w="min(560px, 100%)" /><S h={52} w="min(460px, 85%)" /></div>
      <S h={300} w={300} r={999} style={{ justifySelf: "center", maxWidth: "70vw", maxHeight: "70vw" }} />
    </div>
    <Cifras />
    <Filas />
  </Marco>
);

export const EsqueletoLista = ({ barra = false }: { barra?: boolean }) => <Marco barra={barra}><Titulo /><Filas n={6} /></Marco>;

/** QR del equipo, reporte y seguimiento. */
export const EsqueletoProducto = () => (
  <Marco className="wrap prod-main" barra>
    <div className="sk-centro"><S h={16} w={150} /><S h={46} w="min(320px, 80%)" /><S h={300} r={22} /><S h={52} w="min(360px, 100%)" r={999} /></div>
  </Marco>
);

/** Panel lateral de un ticket mientras se lee su detalle. */
export const EsqueletoPanel = () => (
  <aside className="tkp card sk-main" aria-busy="true">
    <span className="sr-only" role="status">Cargando el ticket…</span>
    <S h={20} w={130} /><S h={26} w="75%" /><S h={4} /><S h={56} r={14} /><S h={90} r={16} /><S h={44} r={999} />
  </aside>
);
