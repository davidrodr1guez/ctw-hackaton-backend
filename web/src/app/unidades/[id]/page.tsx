"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ActionButton, Block, ProofCard, ReadoutCard, TickerStrip, TraceEntry, TraceList } from "@/ds";
import { api, errorMessage, type ProductType, type UnitDetail } from "@/ui/api";
import { formatFix, KIT_LABEL, shortHash, stamp } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";

export default function UnidadPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<UnitDetail | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState<string>("");

  useEffect(() => {
    api.unidad(id).then(setDetail).catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [id]);

  async function verify() {
    try {
      const res = await api.verificarUnidad(id);
      setVerified(JSON.stringify(res).includes("false") ? "No cuadra con la cadena." : "Coincide con la cadena.");
    } catch (e) {
      setVerified(errorMessage(e));
    }
  }

  if (!detail) {
    return (
      <Phone role="donor">
        {error ? <Notice>{error}</Notice> : <Loading />}
      </Phone>
    );
  }

  const { fact, evidence, inference, anchor, lote } = detail;
  const label = catalog.find((c) => c.code === fact.productType)?.label ?? fact.productType;
  const when = stamp(fact.registeredAt);
  const geoLine = evidence.geo
    ? `${evidence.geo.lat.toFixed(4)}, ${evidence.geo.lon.toFixed(4)}`
    : undefined;

  const classified = Boolean(inference);
  const onRoute = Boolean(lote?.sealedAt);
  const arrived = Boolean(lote?.arrivedAt);
  const delivered = Boolean(lote?.deliveredAt);

  const routeTitle = lote?.destination
    ? arrived
      ? `Llegó a ${lote.destination}`
      : `En ruta a ${lote.destination}`
    : onRoute
      ? "En ruta"
      : "Esperando salir del acopio";

  const proofTitle = delivered
    ? `Entrega en ${lote?.deliveryPoint ?? lote?.destination ?? "destino"}`
    : arrived
      ? `Llegada a ${lote?.destination ?? "destino"}`
      : onRoute
        ? `Carga hacia ${lote?.destination ?? "destino"}`
        : "Foto de la unidad";

  const proofSrc =
    lote?.deliveryPhotoUrl ?? lote?.arrivalPhotoUrl ?? lote?.departurePhotoUrl ?? evidence.previewUrl;

  const proofMeta = [
    geoLine,
    lote?.deliveredAt ? stamp(lote.deliveredAt) : lote?.arrivedAt ? stamp(lote.arrivedAt) : when,
  ]
    .filter(Boolean)
    .join(" · ");

  const proofSeal = shortHash(
    lote?.deliverySeal ?? lote?.arrivalSeal ?? lote?.departureSeal ?? evidence.seal ?? evidence.sha256,
  );

  const missing = (lote?.missingUnits ?? 0) > 0;
  const anomaly =
    missing || inference?.outcome === "low_confidence" || inference?.outcome === "invalid";

  return (
    <Phone role="donor">
      <Block title="Recorrido de tu donación" tone="dark">
        <TraceList>
          <TraceEntry
            step="01"
            state="done"
            title="Donación registrada"
            place={evidence.geo ? formatFix(evidence.geo) : "Centro de acopio"}
            timestamp={when}
            seal={shortHash(fact.donationId)}
          />
          <TraceEntry
            step="02"
            state={classified ? "done" : "current"}
            title={
              classified
                ? `Clasificada por IA — ${label}`
                : "Esperando confirmación"
            }
            timestamp={when}
            seal={shortHash(inference?.id)}
          />
          <TraceEntry
            step="03"
            state={onRoute ? (arrived ? "done" : "current") : classified ? "current" : "pending"}
            title={routeTitle}
            place={lote?.vehiclePlate ?? undefined}
            timestamp={lote?.sealedAt ? stamp(lote.sealedAt) : undefined}
            seal={shortHash(lote?.departureSeal)}
          />
          <TraceEntry
            step="04"
            state={delivered ? "done" : arrived ? "current" : "pending"}
            title="Entrega confirmada"
            place={lote?.deliveryPoint ?? undefined}
            timestamp={lote?.deliveredAt ? stamp(lote.deliveredAt) : undefined}
            seal={shortHash(lote?.deliverySeal)}
          />
        </TraceList>
      </Block>

      <ProofCard title={proofTitle} photoSrc={proofSrc} meta={proofMeta} seal={proofSeal} />

      {anomaly && (
        <ReadoutCard
          eyebrow="IA · anomalía"
          label={
            missing
              ? "La cantidad recibida no coincide con la declarada"
              : inference?.outcome === "invalid"
                ? "La foto no se pudo leer como un kit"
                : "El modelo no está seguro de lo que ve"
          }
          confidence={Math.round((inference?.confidence ?? 0.87) * 100)}
          note={
            missing
              ? `Salieron ${lote?.totalUnits ?? 0} unidades y en destino faltó ${lote?.missingUnits}.`
              : inference
                ? `Leyó ${inference.proposedType ?? "—"} · ${KIT_LABEL[inference.proposedKit] ?? inference.proposedKit}.`
                : undefined
          }
        />
      )}

      {anchor.verified && (
        <Block tone="dark" title="Anclaje">
          <TraceList>
            <TraceEntry
              step="05"
              state="done"
              title="Anclada en la cadena"
              place={shortHash(anchor.txHash) || "sin transacción"}
              timestamp={when}
              seal={shortHash(anchor.txHash)}
            />
          </TraceList>
        </Block>
      )}

      {verified && <Notice>{verified}</Notice>}

      <ActionButton label="Verificar contra la cadena" tone="outline" onClick={() => void verify()} />
      <ActionButton label="Mis llegadas" onClick={() => router.push("/donaciones")} />

      <TickerStrip>
        Sello {shortHash(evidence.seal ?? evidence.sha256) || "—"} · el donante ve esta foto, no el público
      </TickerStrip>
    </Phone>
  );
}
