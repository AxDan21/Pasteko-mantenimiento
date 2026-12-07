import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import BarraProgreso from "@/components/BarraProgreso";
import "./globals.css";
import { SCRIPT_TEMA } from "@/lib/tema";

export const metadata: Metadata = {
  title: "Pasteko Mantenimiento",
  description: "Guías de equipos para tiendas y hojas de servicio para técnicos.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1d1b" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // suppressHydrationWarning: el script de tema puede poner data-theme en <html> antes de hidratar.
    <html lang="es-MX" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>
        <Suspense fallback={null}><BarraProgreso /></Suspense>
        {children}
      </body>
    </html>
  );
}
