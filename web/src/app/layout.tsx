import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "trazo · donaciones de ayuda",
  description: "Ver lo que piden, registrar en el centro y seguir el lote hasta la entrega.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
