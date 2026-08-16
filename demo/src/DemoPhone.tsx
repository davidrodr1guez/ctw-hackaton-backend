import React from "react";
import { Screen, TabBar } from "../../web/src/ds";
import { Shine } from "./motion";

const glyph = (...d: string[]) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {d.map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);

const IconHome = glyph("M3 8.5 10 3l7 5.5V17H3z", "M8 17v-5h4v5");
const IconNeeds = glyph("M4 5h12M4 10h12M4 15h8");
const IconBox = glyph("M3 6.5 10 3l7 3.5V14L10 17.5 3 14z", "M3 6.5 10 10l7-3.5M10 10v7.5");

const TABS = {
  donor: [
    { id: "/", label: "Inicio", icon: IconHome },
    { id: "/solicitudes", label: "Qué falta", icon: IconNeeds },
    { id: "/donaciones", label: "Mis llegadas", icon: IconBox },
  ],
  volunteer: [
    { id: "/", label: "Acopio", icon: IconHome },
    { id: "/lotes", label: "Lotes", icon: IconBox },
  ],
};

export function DemoPhone({
  children,
  role = "donor",
  active = "/",
  overlay,
  shineAt,
}: {
  children: React.ReactNode;
  role?: "donor" | "volunteer";
  active?: string;
  overlay?: React.ReactNode;
  /** Frame (relative to this scene) where the light sweep crosses the device. */
  shineAt?: number;
}) {
  return (
    <div className="demo-device">
      <div className="demo-device__notch" />
      <div className="demo-phone">
        <Screen tabBar={<TabBar items={TABS[role]} activeId={active} />}>{children}</Screen>
        {overlay}
        {shineAt != null && <Shine at={shineAt} />}
      </div>
    </div>
  );
}
