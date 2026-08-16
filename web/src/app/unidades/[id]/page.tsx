"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ActionButton, Block, MemberCard, PageHead, TickerStrip, TraceEntry, TraceList } from "@/ds";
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
        <PageHead title="Trazabilidad" />
        {error ? <Notice>{error}</Notice> : <Loading />}
      </Phone>
    );
  }

  const { fact, evidence, inference, anchor, lote } = detail;
  const label = catalog.find((c) => c.code === fact.productType)?.label ?? fact.productType;
  const when = stamp(fact.registeredAt);

  return (
    <Phone role="donor">
      <PageHead title="Dónde va la donación" reference={shortHash(fact.unitId)} />

      <MemberCard
        tier={label}
        caption="Unidad registrada"
        watermark="Trazo"
        stats={[
          { label: "Kit", value: KIT_LABEL[fact.kit] ?? fact.kit },
          { label: "Cadena", value: anchor.verified ? "Anclada" : "Pendiente" },
        ]}
      />

      <Block footnote="La foto no se publica: on-chain solo va su sello, la huella de la foto atada al lugar donde se tomó.">
        <TraceList>
          <TraceEntry
            step="01"
            state="done"
            title="Necesidad publicada"
            place={`Solicitud ${shortHash(fact.requestId)}`}
            seal={shortHash(fact.requestId)}
          />
          <TraceEntry
            step="02"
            state="done"
            title="Llegada al centro"
            place={`Registro ${shortHash(fact.donationId)}`}
            actor="Sin reserva de cupo"
          />
          <TraceEntry
            step="03"
            state="done"
            title="Unidad fotografiada"
            place={
              evidence.geo
                ? formatFix(evidence.geo)
                : "Evidencia cifrada en el servidor · sin ubicación"
            }
            timestamp={when}
            actor={evidence.geo ? "Ubicación sellada junto con la foto" : undefined}
            showEvidence
            evidenceSrc={evidence.previewUrl}
            seal={shortHash(evidence.seal ?? evidence.sha256)}
          />
          <TraceEntry
            step="04"
            state="done"
            title="Confirmada por una persona"
            place={
              inference
                ? `El modelo leyó ${inference.proposedType ?? "—"} · ${Math.round(inference.confidence * 100)}%`
                : "Sin lectura registrada"
            }
            actor={inference ? `Modelo ${inference.modelVersion} · sugerencia, no hecho` : undefined}
          />
          <TraceEntry
            step="05"
            state={anchor.verified ? "done" : "current"}
            title={anchor.verified ? "Anclada en la cadena" : "Anclaje pendiente"}
            place={anchor.txHash ?? "sin transacción"}
            timestamp={when}
            seal={shortHash(anchor.txHash)}
          />
          <TraceEntry
            step="06"
            state={lote?.sealedAt ? "done" : "current"}
            title={lote?.sealedAt ? "Cargada al transporte" : "Esperando salir del acopio"}
            place={
              lote?.sealedAt
                ? `${lote.vehiclePlate ?? "—"} · destino ${lote.destination ?? "—"}`
                : "Sale cuando el acopio arme el lote"
            }
            timestamp={lote?.sealedAt ? stamp(lote.sealedAt) : undefined}
            actor={lote ? `Lote ${lote.code}` : undefined}
            showEvidence={Boolean(lote?.sealedAt)}
            evidenceSrc={lote?.departurePhotoUrl ?? undefined}
            seal={shortHash(lote?.departureSeal)}
          />
          {lote?.sealedAt && (
            <TraceEntry
              step="07"
              state={lote.arrivedAt ? "done" : "current"}
              title={lote.arrivedAt ? "Llegada al destino" : "En ruta al destino"}
              place={lote.destination ?? "—"}
              timestamp={lote.arrivedAt ? stamp(lote.arrivedAt) : "Falta el registro de llegada"}
              actor={
                lote.arrivedAt
                  ? lote.missingUnits > 0
                    ? `Faltó ${lote.missingUnits} frente a la salida · ${lote.arrivalNote ?? ""}`
                    : "Llegó completo frente a la salida"
                  : undefined
              }
              showEvidence
              evidenceSrc={lote.arrivalPhotoUrl ?? undefined}
              seal={shortHash(lote.arrivalSeal)}
            />
          )}
          {lote?.arrivedAt && (
            <TraceEntry
              step="08"
              state={lote.deliveredAt ? "done" : "current"}
              title={lote.deliveredAt ? "Entregada" : "Pendiente de entrega"}
              place={lote.deliveryPoint ?? "Por asignar"}
              timestamp={lote.deliveredAt ? stamp(lote.deliveredAt) : undefined}
              actor={
                lote.deliveredAt
                  ? `${lote.families ?? 0} familias · ${lote.confirmation ?? ""}`
                  : undefined
              }
              showEvidence={Boolean(lote.deliveredAt)}
              evidenceSrc={lote.deliveryPhotoUrl ?? undefined}
              seal={shortHash(lote.deliverySeal)}
            />
          )}
        </TraceList>
      </Block>

      {verified && <Notice>{verified}</Notice>}

      <ActionButton label="Verificar contra la cadena" tone="outline" onClick={() => void verify()} />
      <ActionButton label="Mis llegadas" onClick={() => router.push("/donaciones")} />

      <TickerStrip>
        Sello {shortHash(evidence.seal ?? evidence.sha256) || "—"} · el donante ve esta foto, no el público
      </TickerStrip>
    </Phone>
  );
}
