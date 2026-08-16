"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ActionButton,
  Block,
  EvidenceFrame,
  PageHead,
  ReadoutCard,
  RecordRow,
  StampCard,
  TickerStrip,
} from "@/ds";
import {
  api,
  errorMessage,
  type Donation,
  type Inference,
  type KitRequest,
  type ProductType,
  type Unit,
} from "@/ui/api";
import { KIT_LABEL, shortHash } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";

type Phase = "capture" | "reading" | "readout" | "registered";

export default function DonarPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const fileInput = useRef<HTMLInputElement>(null);

  const [donation, setDonation] = useState<Donation | null>(null);
  const [request, setRequest] = useState<KitRequest | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [phase, setPhase] = useState<Phase>("capture");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [inference, setInference] = useState<Inference | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .donacion(id)
      .then(async (d) => {
        setDonation(d);
        const req = await api.solicitud(d.requestId);
        setRequest(req);
      })
      .catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [id]);

  const label = (code?: string | null) =>
    (code && catalog.find((c) => c.code === code)?.label) || code || "—";

  function resetCapture() {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl("");
    setInference(null);
    setUnit(null);
    setError("");
    setPhase("capture");
  }

  async function onPhoto(file: File) {
    setError("");
    setPhotoUrl(URL.createObjectURL(file));
    setPhase("reading");
    try {
      const read = await api.reconocer(id, file);
      setInference(read);
      setPhase("readout");
    } catch (e) {
      setError(errorMessage(e));
      setPhase("capture");
    }
  }

  async function commit(action: "confirm" | "correct_same_type") {
    if (!inference) return;
    setError("");
    try {
      const result = await api.registrarUnidad(id, inference.id, action);
      if ("discarded" in result) return resetCapture();
      setUnit(result);
      const [nextDonation, nextRequest] = await Promise.all([
        api.donacion(id),
        request ? api.solicitud(request.id) : Promise.resolve(null),
      ]);
      setDonation(nextDonation);
      if (nextRequest) setRequest(nextRequest);
      setPhase("registered");
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  if (!donation) {
    return (
      <Phone role="donor">
        <PageHead title="Evidencia" />
        {error ? <Notice>{error}</Notice> : <Loading />}
      </Phone>
    );
  }

  const hinted = label(donation.hintProductType);
  const requestedCodes = new Set((request?.items ?? []).map((i) => i.productType));
  const remainingForHint = donation.hintProductType
    ? request?.items.find((i) => i.productType === donation.hintProductType)?.remaining
    : undefined;
  const closed = donation.status !== "open";

  const unusable = inference
    ? inference.outcome === "invalid" || inference.outcome === "unusable"
    : false;
  const notInRequest = Boolean(
    inference && !unusable && inference.proposedType && !requestedCodes.has(inference.proposedType),
  );
  const registrable = Boolean(inference) && !unusable && !notInRequest;

  return (
    <Phone role="donor">
      <PageHead
        title="Evidencia"
        reference={request ? `${KIT_LABEL[request.kit] ?? request.kit}` : undefined}
      />

      <StampCard
        title={`${donation.registeredQty} unidades registradas en esta llegada`}
        earned={donation.registeredQty}
        total={Math.max(donation.registeredQty, remainingForHint ?? donation.registeredQty, 1)}
      />

      {closed && phase !== "registered" ? (
        <>
          <Block title="Llegada cerrada" footnote="Las unidades ya registradas siguen en el trazo.">
            <RecordRow title={hinted} meta={`${donation.registeredQty} con prueba`} status="Cerrada" />
          </Block>
          <ActionButton label="Ver mis llegadas" onClick={() => router.push("/donaciones")} />
        </>
      ) : phase === "registered" && unit ? (
        <>
          <Block
            title="Unidad registrada"
            footnote="El sello es la huella de la foto en la cadena. La foto no se publica."
          >
            <RecordRow title={label(unit.productType)} meta={KIT_LABEL[unit.kit] ?? unit.kit} status="Sellada" />
            <RecordRow title="Sello on-chain" meta={unit.txHash ?? "sin transacción"} status={shortHash(unit.txHash)} />
          </Block>

          <ActionButton label="Ver la trazabilidad" tone="outline" onClick={() => router.push(`/unidades/${unit.id}`)} />
          <ActionButton label="Siguiente unidad" onClick={resetCapture} />
        </>
      ) : (
        <>
          <EvidenceFrame
            state={phase === "capture" ? "empty" : phase === "reading" ? "analyzing" : "captured"}
            photoSrc={photoUrl || undefined}
            hint={
              donation.hintProductType
                ? `Fotografía una unidad de ${hinted}, sola y completa dentro del marco.`
                : "Fotografía una unidad del pedido, sola y completa dentro del marco."
            }
            statusLabel="Leyendo la foto"
            caption={phase === "capture" ? undefined : `Unidad ${donation.registeredQty + 1}`}
            onCapture={() => fileInput.current?.click()}
          />
          <input
            ref={fileInput}
            className="app-file-input"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void onPhoto(file);
            }}
          />

          {phase === "readout" && inference && (
            <>
              {registrable && (
                <ReadoutCard
                  eyebrow={
                    inference.outcome === "low_confidence" ? "IA · revisa" : "IA · lectura"
                  }
                  label={label(inference.proposedType)}
                  confidence={Math.round(inference.confidence * 100)}
                  items={[
                    KIT_LABEL[inference.proposedKit] ?? inference.proposedKit,
                    `Umbral del modelo ${Math.round(inference.threshold * 100)}%`,
                    inference.outcome === "low_confidence"
                      ? "El modelo no está seguro: revísala tú"
                      : "El modelo sugiere. Tú confirmas.",
                  ]}
                  note="El modelo solo sugiere. El registro queda a tu nombre."
                  confirmLabel="Confirmar"
                  correctLabel="Corregir"
                  onConfirm={() => void commit("confirm")}
                  onCorrect={() => void commit("correct_same_type")}
                />
              )}

              {notInRequest && (
                <Block
                  title="No está en este pedido"
                  footnote="Ese producto no lo pidió la entidad en esta solicitud. Toma otra foto o entra desde otro pedido."
                >
                  <RecordRow
                    index="01"
                    title="Leído en la foto"
                    meta={label(inference.proposedType)}
                    status={`${Math.round(inference.confidence * 100)}%`}
                    flag
                  />
                </Block>
              )}

              {unusable && (
                <Block
                  title="La foto no sirve"
                  footnote="Acerca el producto, mejora la luz y evita que salgan varias unidades a la vez."
                >
                  <RecordRow
                    title={inference.outcome === "unusable" ? "Imagen ilegible" : "No se reconoce un producto del catálogo"}
                    meta={`Modelo ${inference.modelVersion}`}
                    status="Descartar"
                    flag
                  />
                </Block>
              )}

              {!registrable && <ActionButton label="Tomar otra foto" onClick={resetCapture} />}
            </>
          )}

          {error && <Notice>{error}</Notice>}
        </>
      )}

      <TickerStrip>La lectura del modelo no es un hecho · lo es tu confirmación</TickerStrip>
    </Phone>
  );
}
