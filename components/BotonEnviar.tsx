"use client";
import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { texto?: string; clase?: string };

/** Botón de envío con indicador de carga: se desactiva y gira mientras el servidor responde. */
export default function BotonEnviar({ texto, clase, className = clase ?? (texto ? "btn primary" : undefined), children, disabled, ...resto }: Props) {
  const { pending, data } = useFormStatus();
  // Con varios botones en un mismo formulario, solo gira el que se tocó.
  const mio = pending && (!resto.name || data?.get(resto.name) === String(resto.value ?? ""));
  return (
    <button type="submit" {...resto} className={[className, mio && "cargando"].filter(Boolean).join(" ") || undefined}
      disabled={disabled || pending} aria-busy={mio || undefined}>
      {children ?? texto}
    </button>
  );
}
