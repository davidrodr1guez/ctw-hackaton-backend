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
  type ProductType,
  type Unit,
} from "@/ui/api";
import { KIT_LABEL, faltan, plural, shortHash } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";

type Phase = "capture" | "reading" | "readout" | "registered";

/**
 * El corazón del flujo: una foto por unidad.
 *
 * foto → `POST /reconocer` (el modelo sugiere) → la persona confirma o corrige
 * → `POST /unidades` (nace el hecho y se ancla on-chain). El modelo nunca
 * cierra el ciclo solo: `isFact` viene en false hasta que alguien decide.
 */
export default function DonarPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const fileInput = useRef<HTMLInputElement>(null);

  const [donation, setDonation] = useState<Donation | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [phase, setPhase] = useState<Phase>("capture");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [inference, setInference] = useState<Inference | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.donacion(id).then(setDonation).catch((e) => setError(errorMessage(e)));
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
      setDonation(await api.donacion(id));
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

  const declared = label(donation.productType);
  const done = donation.remainingQty <= 0 || donation.status !== "open";

  /* El backend rechaza registrar cuando la lectura no sirve o es de otro tipo.
     La pantalla lo dice antes de dejar confirmar, en vez de provocar un 409. */
  const unusable = inference
    ? inference.outcome === "invalid" || inference.outcome === "unusable"
    : false;
  const mismatch = inference ? !unusable && inference.proposedType !== donation.productType : false;
  const registrable = Boolean(inference) && !unusable && !mismatch;

  return (
    <Phone role="donor">
      <PageHead title="Evidencia" reference={`${donation.declaredQty} × ${declared}`} />

      <StampCard
        title={`Van ${donation.registeredQty} de ${donation.declaredQty} unidades con prueba`}
        earned={donation.registeredQty}
        total={donation.declaredQty}
      />

      {done && phase !== "registered" ? (
        <>
          <Block title="Donación completa" footnote="Todas las unidades declaradas tienen foto y sello.">
            <RecordRow title={declared} meta={plural(donation.registeredQty, "unidad registrada", "unidades registradas")} status="Cerrada" />
          </Block>
          <ActionButton label="Ver mis donaciones" onClick={() => router.push("/donaciones")} />
        </>
      ) : phase === "registered" && unit ? (
        <>
          <Block
            title="Unidad registrada"
            footnote="El sello es la huella de la foto en la cadena. La foto no se publica."
          >
            <RecordRow title={label(unit.productType)} meta={`Kit de ${KIT_LABEL[unit.kit] ?? unit.kit}`} status="Sellada" />
            <RecordRow title="Sello on-chain" meta={unit.txHash ?? "sin transacción"} status={shortHash(unit.txHash)} />
          </Block>

          <ActionButton label="Ver la trazabilidad" tone="outline" onClick={() => router.push(`/unidades/${unit.id}`)} />
          {donation.remainingQty > 0 ? (
            <ActionButton label={`Siguiente unidad (${faltan(donation.remainingQty, "unidad", "unidades")})`} onClick={resetCapture} />
          ) : (
            <ActionButton label="Terminar" onClick={() => router.push("/donaciones")} />
          )}
        </>
      ) : (
        <>
          <EvidenceFrame
            state={phase === "capture" ? "empty" : phase === "reading" ? "analyzing" : "captured"}
            photoSrc={photoUrl || undefined}
            hint={`Fotografía una unidad de ${declared}, sola y completa dentro del marco.`}
            statusLabel="Leyendo la foto"
            caption={phase === "capture" ? undefined : `Unidad ${donation.registeredQty + 1} de ${donation.declaredQty}`}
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
                  label={label(inference.proposedType)}
                  confidence={Math.round(inference.confidence * 100)}
                  items={[
                    `Kit ${KIT_LABEL[inference.proposedKit] ?? inference.proposedKit}`,
                    `Umbral del modelo ${Math.round(inference.threshold * 100)}%`,
                    inference.outcome === "low_confidence"
                      ? "El modelo no está seguro: revísala tú"
                      : "Coincide con lo que declaraste",
                  ]}
                  note="El modelo solo sugiere. El registro queda a tu nombre, así que corrige antes de confirmar si algo no cuadra."
                  confirmLabel="Confirmar"
                  correctLabel="Corregir"
                  onConfirm={() => void commit("confirm")}
                  onCorrect={() => void commit("correct_same_type")}
                />
              )}

              {mismatch && (
                <Block
                  title="No coincide"
                  footnote="Solo se registra lo que declaraste. Toma la foto del producto correcto o declara otra donación."
                >
                  <RecordRow index="01" title="Declarado por ti" meta={declared} status={String(donation.declaredQty)} />
                  <RecordRow
                    index="02"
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
