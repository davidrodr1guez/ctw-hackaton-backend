import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "trazo · kits de ayuda",
  description: "Donar, reconocer y registrar unidades con huella verificable.",
};

/*
 * Sin <Nav>: la navegación del producto es el TabBar del DS, que vive dentro
 * de cada Screen. Sin webfont: kiosk se dibuja en la pila Helvetica/Arial.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
