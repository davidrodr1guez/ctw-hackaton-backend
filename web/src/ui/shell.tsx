"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Screen, TabBar, Wordmark } from "@/ds";
import type { Role } from "@/ui/api";

const ROLE_BADGE: Record<Role, string> = {
  donor: "DONANTE",
  entity: "ENTIDAD",
  volunteer: "GESTOR",
};

/* Glifos de 20×20 en currentColor — el TabBar les pone el color. */
const glyph = (...d: string[]) => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {d.map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);

export const IconHome = glyph("M3 8.5 10 3l7 5.5V17H3z", "M8 17v-5h4v5");
export const IconNeeds = glyph("M4 5h12M4 10h12M4 15h8");
export const IconBox = glyph("M3 6.5 10 3l7 3.5V14L10 17.5 3 14z", "M3 6.5 10 10l7-3.5M10 10v7.5");

export const ArtBox = (
  <svg width={72} height={72} viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
    <path d="M10 24 36 12l26 12v24L36 60 10 48z" />
    <path d="M10 24l26 12 26-12M36 36v24" />
  </svg>
);

export const ArtList = (
  <svg width={72} height={72} viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
    <path d="M14 20h44M14 32h44M14 44h28M14 56h18" />
  </svg>
);

const DONOR_TABS = [
  { id: "/", label: "Inicio", icon: IconHome },
  { id: "/solicitudes", label: "Qué falta", icon: IconNeeds },
  { id: "/donaciones", label: "Mis donaciones", icon: IconBox },
];

const ENTITY_TABS = [
  { id: "/", label: "Panel", icon: IconHome },
  { id: "/solicitudes", label: "Solicitudes", icon: IconNeeds },
  { id: "/solicitudes/nueva", label: "Publicar", icon: IconBox },
];

const VOLUNTEER_TABS = [
  { id: "/", label: "Acopio", icon: IconHome },
  { id: "/lotes", label: "Lotes", icon: IconBox },
];

const TABS_BY_ROLE: Record<Role, typeof DONOR_TABS> = {
  donor: DONOR_TABS,
  entity: ENTITY_TABS,
  volunteer: VOLUNTEER_TABS,
};

/**
 * Una pantalla del producto: el suelo oscuro, el teléfono centrado y el
 * `Screen` de kiosk adentro. Toda página se monta aquí.
 */
export function Phone({
  children,
  role,
  tabs = true,
}: {
  children: React.ReactNode;
  role?: Role | null;
  tabs?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const items = TABS_BY_ROLE[role ?? "donor"];
  /* Una ruta hija (p. ej. /lotes/<id>/carga) deja marcada su pestaña raíz. */
  const active =
    items.find((t) => t.id === pathname)?.id ??
    items.filter((t) => t.id !== "/").find((t) => pathname.startsWith(t.id))?.id ??
    items[0].id;

  return (
    <div className="app-ground">
      <div className="app-phone">
        <Screen
          tabBar={
            tabs && role ? <TabBar items={items} activeId={active} onSelect={(id) => router.push(id)} /> : undefined
          }
        >
          {role && <Wordmark name="trazo" badge={ROLE_BADGE[role]} />}
          {children}
        </Screen>
      </div>
    </div>
  );
}

/** Línea de estado en el idioma del sistema: micro, tracked, sin color. */
export function Notice({ children }: { children: React.ReactNode }) {
  return <div className="app-notice">{children}</div>;
}

/** Espera y vacío, para no dejar la pantalla en blanco mientras carga. */
export function Loading({ label = "Cargando" }: { label?: string }) {
  return <div className="app-notice">{label}…</div>;
}
