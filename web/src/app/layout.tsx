import type { ReactNode } from "react";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
});

export const metadata = {
  title: "trazo · donaciones de ayuda",
  description: "Ver lo que piden, registrar en el centro y seguir el lote hasta la entrega.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={outfit.variable}>
      <body className={outfit.className}>{children}</body>
    </html>
  );
}
