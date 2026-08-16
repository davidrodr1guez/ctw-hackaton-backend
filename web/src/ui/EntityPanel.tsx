"use client";

import { useEffect, useState } from "react";
import { Block, MemberCard, RecordRow, TickerStrip } from "@/ds";
import { api, type KitRequest, type ProductType } from "@/ui/api";
import { Loading } from "@/ui/shell";

/**
 * El panel de la entidad: lo que pidió y cuánto de eso ya tiene prueba.
 * Todas las cifras salen de `GET /api/solicitudes` — techo, reservado y
 * registrado los calcula el backend, no esta pantalla.
 */
export function EntityPanel({
  requests,
  kitLabel,
}: {
  requests: KitRequest[] | null;
  kitLabel: Record<string, string>;
}) {
  const [catalog, setCatalog] = useState<ProductType[]>([]);

  useEffect(() => {
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, []);

  if (!requests) return <Loading />;

  /* El catálogo trae la etiqueta legible; el backend guarda el código. */
  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;

  const totals = requests.reduce(
    (acc, r) => {
      for (const i of r.items) {
        acc.ceiling += i.ceiling;
        acc.reserved += i.reservedUnits;
        acc.registered += i.registeredUnits;
      }
      return acc;
    },
    { ceiling: 0, reserved: 0, registered: 0 },
  );

  const sinPrueba = totals.reserved - totals.registered;

  return (
    <>
      <MemberCard
        tier={String(totals.registered)}
        caption="Unidades con prueba"
        watermark="Trazo"
        stats={[
          { label: "Comprometidas", value: String(totals.reserved) },
          { label: "Techo", value: String(totals.ceiling) },
          { label: "Sin prueba", value: String(sinPrueba) },
        ]}
      />

      {requests.length === 0 ? (
        <Block title="Solicitudes" footnote="Aún no has publicado ninguna necesidad.">
          <div className="app-notice">Publica la primera para que los donantes la vean.</div>
        </Block>
      ) : (
        requests.map((r) => (
          <Block
            key={r.id}
            title={`${kitLabel[r.kit] ?? r.kit} · ${r.kitCount} kits`}
            footnote={r.status === "open" ? undefined : "Solicitud cerrada."}
          >
            {r.items.map((i, n) => (
              <RecordRow
                key={i.productType}
                index={String(n + 1).padStart(2, "0")}
                title={label(i.productType)}
                meta={`${i.registeredUnits} con prueba · ${i.reservedUnits} comprometidas · techo ${i.ceiling}`}
                status={i.reservedUnits > i.registeredUnits ? `${i.reservedUnits - i.registeredUnits} sin foto` : "Al día"}
                flag={i.reservedUnits > i.registeredUnits}
              />
            ))}
          </Block>
        ))
      )}

      <TickerStrip>Una unidad solo cuenta cuando alguien confirmó su foto</TickerStrip>
    </>
  );
}
