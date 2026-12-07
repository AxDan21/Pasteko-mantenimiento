/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import IconoUI from "@/components/IconoUI";

export const metadata = { title: "Iniciar sesión · Pasteko Mantenimiento" };

const ERRORES: Record<string, string> = {
  credenciales: "Correo o contraseña incorrectos. Revisa e intenta de nuevo.",
  inactivo: "Tu usuario está desactivado. Pide a Mantenimiento que lo active.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return (
    <main className="lg-pagina">
      {/* Marca */}
      <section className="lg-marca">
        <span className="lg-circulo"><img className="teko flota" src="/mascota.webp" alt="Teko, la mascota de Pasteko" /></span>
        <h2>Que ninguna tienda <span>se detenga.</span></h2>
        <p>Reportes de tiendas, hojas de servicio, preventivos y gastos de mantenimiento en un solo lugar.</p>
      </section>

      {/* Formulario */}
      <section className="lg-form">
        <div className="lg-caja">
          <div className="lg-tit">
            <p className="lg-eyebrow">Mantenimiento Pasteko</p>
            <h1>Hola de nuevo</h1>
            <p>Técnicos, supervisores y Mantenimiento: entra con el correo y la contraseña que te dio Mantenimiento.</p>
          </div>

          <LoginForm next={next} error={error ? ERRORES[error] ?? "No se pudo iniciar sesión." : null} />

          <Link className="lg-qr" href="/escanear">
            <IconoUI nombre="qr" tam={24} />
            <span className="lg-qr-t">
              <b>¿Eres tienda? Reporta sin cuenta</b>
              <span>Escanea el QR de la etiqueta del equipo.</span>
            </span>
            <IconoUI nombre="derecha" tam={16} grosor={2.2} />
          </Link>
        </div>
      </section>
    </main>
  );
}
