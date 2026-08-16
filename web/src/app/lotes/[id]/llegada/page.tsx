"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ActionButton, Block, FieldRow, PageHead, RecordRow, TickerStrip } from "@/ds";
import { api, errorMessage, type Lote, type ProductType } from "@/ui/api";
import { faltan, stamp } from "@/ui/format";
import { PhotoFrame, StoredPhoto } from "@/ui/PhotoFrame";
import { Loading, Notice, Phone } from "@/ui/shell";

/**
 * 08 · Llegada — la foto de llegada contra la de salida, y el faltante a la vista.
 *
 * El conteo arranca en lo que salió: lo normal es que llegue todo, y bajar un
 * número es un acto deliberado. Si algo falta, la nota deja de ser opcional
 * porque es lo que el donante va a leer.
 */
export default function LlegadaPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [lote, setLote] = useState<Lote | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .lote(id)
      .then((l) => {
        setLote(l);
        setCounts(Object.fromEntries(l.lines.map((line) => [line.productType, String(line.sentQty)])));
      })
      .catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [id]);

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;

  const missing = (lote?.lines ?? []).reduce((acc, line) => {
    const counted = Number(counts[line.productType] ?? line.sentQty);
    return acc + Math.max(0, line.sentQty - (Number.isFinite(counted) ? counted : 0));
  }, 0);
  const needsNote = missing > 0 && !note.trim();
  const ready = Boolean(photo) && !needsNote;

  async function confirm() {
    if (!photo || !lote) return;
    setBusy(true);
    setError("");
    try {
      await api.registrarLlegada(id, {
        counts: lote.lines.map((l) => ({
          productType: l.productType,
          arrivedQty: Number(counts[l.productType] ?? l.sentQty),
        })),
        note,
        photo,
      });
      router.push(`/lotes/${id}/entrega`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (!lote) {
    return (
      <Phone role="volunteer">
        <PageHead title="Llegada a destino" />
        {error ? <Notice>{error}</Notice> : <Loading />}
      </Phone>
    );
  }

  if (lote.status === "open") {
    return (
      <Phone role="volunteer">
        <PageHead title="Llegada a destino" reference={lote.code} />
        <Notice>Este lote todavía no ha salido del acopio.</Notice>
        <ActionButton label="Ir a la carga" onClick={() => router.push(`/lotes/${id}/carga`)} />
      </Phone>
    );
  }

  if (lote.status !== "sealed") {
    return (
      <Phone role="volunteer">
        <PageHead title="Llegada a destino" reference={lote.code} />
        <Block title="Ya se contó" footnote={lote.arrivalNote ?? undefined}>
          {lote.lines.map((l, n) => (
            <RecordRow
              key={l.productType}
              index={String(n + 1).padStart(2, "0")}
              title={label(l.productType)}
              meta={`Salieron ${l.sentQty}`}
              status={String(l.arrivedQty ?? l.sentQty)}
              flag={(l.arrivedQty ?? l.sentQty) < l.sentQty}
            />
          ))}
        </Block>
        <ActionButton label="Ir a la entrega" onClick={() => router.push(`/lotes/${id}/entrega`)} />
      </Phone>
    );
  }

  return (
    <Phone role="volunteer">
      <PageHead title="Llegada a destino" reference={lote.code} />

      <div className="app-row">
        {lote.departurePhotoUrl && (
          <StoredPhoto src={lote.departurePhotoUrl} caption={`Salida · ${stamp(lote.sealedAt ?? undefined)}`} />
        )}
        <PhotoFrame
          file={photo}
          onPick={setPhoto}
          busy={busy}
          hint="Foto al abrir"
          caption={`Llegada · ${lote.destination ?? ""}`}
        />
      </div>

      <Block title="Conteo contra la salida" footnote="Baja el número solo si de verdad llegó menos.">
        {lote.lines.map((l, n) => (
          <FieldRow
            key={l.productType}
            label={`${String(n + 1).padStart(2, "0")} · ${label(l.productType)}`}
            type="number"
            value={counts[l.productType] ?? String(l.sentQty)}
            hint={`Salieron ${l.sentQty}`}
            onChange={(v) => setCounts((prev) => ({ ...prev, [l.productType]: v }))}
          />
        ))}
      </Block>

      <Block footnote="El donante va a ver esta nota junto a la foto de llegada.">
        <FieldRow
          label="Nota de la diferencia"
          value={note}
          onChange={setNote}
          placeholder="Ej: 2 cajas mojadas se descartaron en la vía"
          hint={needsNote ? "Falta algo frente a la salida: explica por qué." : undefined}
        />
      </Block>

      {error && <Notice>{error}</Notice>}

      <ActionButton
        label={busy ? "Registrando…" : "Confirmar llegada"}
        disabled={!ready || busy}
        onClick={confirm}
      />

      <TickerStrip>
        {missing > 0
          ? `${faltan(missing, "unidad", "unidades")} frente a la salida`
          : "Llegó completo frente a la salida"}
      </TickerStrip>
    </Phone>
  );
}
