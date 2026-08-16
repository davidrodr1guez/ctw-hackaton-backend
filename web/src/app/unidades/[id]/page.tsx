"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ActionButton, Block, MemberCard, PageHead, TickerStrip, TraceEntry, TraceList } from "@/ds";
import { api, errorMessage, type ProductType, type UnitDetail } from "@/ui/api";
import { KIT_LABEL, shortHash, stamp } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";

/**
 * Los momentos que esta app realmente registra por unidad, en orden:
 * declarada → fotografiada → leída por el modelo → confirmada por una persona
 * → anclada on-chain. No inventa pasos de transporte que el backend no guarda.
 */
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

  const { fact, evidence, inference, anchor } = detail;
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

      <Block footnote="La foto no se publica: on-chain solo va su huella (sha256).">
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
            title="Donación declarada"
            place={`Donación ${shortHash(fact.donationId)}`}
            actor="Declarada por el donante"
          />
          <TraceEntry
            step="03"
            state="done"
            title="Unidad fotografiada"
            place="Evidencia cifrada en el servidor"
            timestamp={when}
            showEvidence
            evidenceSrc={evidence.previewUrl}
            seal={shortHash(evidence.sha256)}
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
        </TraceList>
      </Block>

      {verified && <Notice>{verified}</Notice>}

      <ActionButton label="Verificar contra la cadena" tone="outline" onClick={() => void verify()} />
      <ActionButton label="Mis donaciones" onClick={() => router.push("/donaciones")} />

      <TickerStrip>Huella {shortHash(evidence.sha256) || "—"} · el donante ve esta foto, no el público</TickerStrip>
    </Phone>
  );
}
