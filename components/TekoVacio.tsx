import type { ReactNode } from "react";

/** Estado vacío: Teko pequeño y una frase corta. */
export default function TekoVacio({ titulo, children, accion }: { titulo: ReactNode; children?: ReactNode; accion?: ReactNode }) {
  return (
    <div className="teko-vacio">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/mascota.webp" alt="" className="teko" />
      <b>{titulo}</b>
      {children && <p>{children}</p>}
      {accion}
    </div>
  );
}
