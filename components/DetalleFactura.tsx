"use client";
import { useRef } from "react";

type Props = {
  titulo: string; concepto: string; datos: [string, string][];
  partes?: { concepto: string; monto: string }[];
};

/** En celular, el concepto de un pago pendiente no cabe en la tarjeta: se abre en una ventana al tocarla. */
export default function DetalleFactura({ titulo, concepto, datos, partes }: Props) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="dir-ver" aria-haspopup="dialog" aria-label={`Ver concepto de ${titulo}`} onClick={() => dlg.current?.showModal()}>
        Ver concepto
      </button>
      {/* Tocar fuera de la ventana también la cierra */}
      <dialog ref={dlg} className="dlg-conf dir-dlg" aria-label={`Concepto de ${titulo}`} onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="dlg-conf-in">
          <h2>{titulo}</h2>
          <p className="dir-dlg-concepto">{concepto}</p>
          {partes && (
            <ul>
              {partes.map((p, i) => <li key={i}><span>{p.concepto}</span><b className="num">{p.monto}</b></li>)}
            </ul>
          )}
          <dl>
            {datos.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="dlg-conf-acc">
            <button type="button" className="btn" onClick={() => dlg.current?.close()}>Cerrar</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
