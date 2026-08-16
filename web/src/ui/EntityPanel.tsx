"use client";

import { useEffect, useState } from "react";
import { Block, MemberCard, RecordRow, TickerStrip } from "@/ds";
import { api, type KitRequest, type ProductType } from "@/ui/api";
import { Loading } from "@/ui/shell";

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

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;

  const totals = requests.reduce(
    (acc, r) => {
      for (const i of r.items) {
        acc.ceiling += i.ceiling;
        acc.registered += i.registeredUnits;
      }
      return acc;
    },
    { ceiling: 0, registered: 0 },
  );

  return (
    <>
      <MemberCard
        tone="mustard"
        tier={String(totals.registered)}
        caption="Unidades registradas"
        watermark="trazo"
        stats={[
          { label: "Techo", value: String(totals.ceiling) },
          { label: "Faltan", value: String(Math.max(0, totals.ceiling - totals.registered)) },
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
            footnote={r.status === "open" ? "El cupo baja cuando se registra una unidad." : "Solicitud cerrada."}
          >
            {r.items.map((i, n) => (
              <RecordRow
                key={i.productType}
                index={String(n + 1).padStart(2, "0")}
                title={label(i.productType)}
                meta={`${i.registeredUnits} registradas · techo ${i.ceiling}`}
                status={i.remaining > 0 ? `${i.remaining} faltan` : "Cubierto"}
              />
            ))}
          </Block>
        ))
      )}

      <TickerStrip>Una unidad solo cuenta cuando alguien confirmó su foto</TickerStrip>
    </>
  );
}
