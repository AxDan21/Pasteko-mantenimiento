import type { EstadoTicket } from "@/lib/tickets";

/** Siguiente paso real del flujo. Solo promete los avisos que la app envía (al técnico, cuando se le asigna). */
export function siguientePaso({ estado, conEquipo, hoja }: { estado: EstadoTicket; conEquipo: boolean; hoja?: number | null }) {
  if (estado === "abierto") return "Sigue asignar un técnico. Al asignarlo le llega un aviso a su celular, si activó las notificaciones.";
  if (estado === "asignado") return "Cuando el técnico salga, márcalo «Va en camino». La tienda lo verá en su enlace de seguimiento.";
  if (estado === "en_proceso") return conEquipo
    ? "Al terminar, la hoja de servicio cierra este reporte."
    : "Este reporte no tiene código de equipo: al terminar, márcalo «Resuelto sin hoja».";
  if (estado === "resuelto") return `${hoja ? `Se cerró con la hoja #${hoja}.` : "Se cerró sin hoja de servicio."} Si la falla vuelve, puedes reabrirlo.`;
  return "Reporte cancelado. Si la falla sigue, puedes reabrirlo.";
}

export default function NotaTeko(props: Parameters<typeof siguientePaso>[0]) {
  return (
    <div className="nota-teko">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/mascota.webp" alt="" className="teko" />
      <p>{siguientePaso(props)}</p>
    </div>
  );
}
