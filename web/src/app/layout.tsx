import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata = {
  title: "ctw · kits de ayuda",
  description: "Donar, reconocer y registrar unidades con huella verificable.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Sora:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Nav />
        <div className="shell">{children}</div>
      </body>
    </html>
  );
}
