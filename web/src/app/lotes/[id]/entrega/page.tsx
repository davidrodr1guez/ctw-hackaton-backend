"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ActionButton, Block, ChoiceRow, FieldRow, PageHead, RecordRow, TickerStrip } from "@/ds";
import { api, errorMessage, type Lote, type ProductType } from "@/ui/api";
import { plural, stamp } from "@/ui/format";
import { PhotoFrame, StoredPhoto } from "@/ui/PhotoFrame";
import { Loading, Notice, Phone } from "@/ui/shell";

const POINTS = ["Albergue San José · Quibdó", "Albergue La Esperanza · Quibdó", "Entrega casa a casa"];
const CONFIRMATIONS = ["Firma del receptor", "Huella", "Testigo de la comunidad"];

/**
 * 09 · Entrega — quién recibió, cuántas familias y con qué prueba se cierra.
 *
 * Se registra el punto y el método de confirmación, nunca el nombre de quien
 * recibe: el donante ve la foto, no la identidad de la persona.
 */
export default function EntregaPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [lote, setLote] = useState<Lote | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [deliveryPoint, setPoint] = useState(POINTS[0]);
  const [families, setFamilies] = useState("");
  const [confirmation, setConfirmation] = useState(CONFIRMATIONS[0]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.lote(id).then(setLote).catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [id]);

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;
  const ready = Boolean(photo) && Number(families) >= 1 && Boolean(deliveryPoint && confirmation);

  async function submit() {
    if (!photo) return;
    setBusy(true);
    setError("");
    try {
      const done = await api.registrarEntrega(id, {
        deliveryPoint,
        families: Number(families),
        confirmation,
        photo,
      });
      setLote(done);
      setBusy(false);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (!lote) {
    return (
      <Phone role="volunteer">
        <PageHead title="Entrega final" />
        {error ? <Notice>{error}</Notice> : <Loading />}
      </Phone>
    );
  }

  if (lote.status === "open" || lote.status === "sealed") {
    return (
      <Phone role="volunteer">
        <PageHead title="Entrega final" reference={lote.code} />
        <Notice>Registra primero la llegada al destino.</Notice>
        <ActionButton
          label={lote.status === "open" ? "Ir a la carga" : "Ir a la llegada"}
          onClick={() => router.push(`/lotes/${id}/${lote.status === "open" ? "carga" : "llegada"}`)}
        />
      </Phone>
    );
  }

  /* Entregado: la cadena quedó cerrada y esto es el acta. */
  if (lote.status === "delivered") {
    return (
      <Phone role="volunteer">
        <PageHead title="Entrega final" reference={lote.code} />
        <Block title="Cadena cerrada" footnote="On-chain quedó la huella de las tres fotos, no las fotos.">
          <RecordRow title={lote.deliveryPoint ?? "—"} meta={stamp(lote.deliveredAt ?? undefined)} status="Entregado" />
          <RecordRow
            title={plural(lote.families ?? 0, "familia atendida", "familias atendidas")}
            meta={lote.confirmation ?? "—"}
            status="Confirmado"
          />
          <RecordRow title="Sello de entrega" meta={lote.deliverySeal ?? "—"} status="Anclado" />
        </Block>
        {lote.deliveryPhotoUrl && (
          <StoredPhoto src={lote.deliveryPhotoUrl} caption={`${stamp(lote.deliveredAt ?? undefined)} · ${lote.deliveryPoint ?? ""}`} />
        )}
        <ActionButton label="Ver los lotes" onClick={() => router.push("/lotes")} />
        <TickerStrip>El donante ve esta foto · los nombres no se publican</TickerStrip>
      </Phone>
    );
  }

  return (
    <Phone role="volunteer">
      <PageHead title="Entrega final" reference={lote.code} />

      <Block title="Destinatario" footnote="No se registra el nombre de quien recibe.">
        <FieldRow
          label="Punto de entrega"
          type="select"
          value={deliveryPoint}
          options={POINTS}
          onChange={setPoint}
        />
        <FieldRow
          label="Familias atendidas"
          type="number"
          value={families}
          onChange={setFamilies}
          placeholder="0"
        />
        {lote.lines.map((l) => (
          <RecordRow
            key={l.productType}
            title={`${label(l.productType)} ×${l.arrivedQty ?? l.sentQty}`}
            meta={`${plural(l.donors, "donante", "donantes")} · llegó a ${lote.destination ?? "destino"}`}
            status="Listo"
          />
        ))}
      </Block>

      <PhotoFrame
        file={photo}
        onPick={setPhoto}
        busy={busy}
        hint="Toma la foto en el momento de entregar."
        caption={`Entrega · ${deliveryPoint}`}
      />

      <ChoiceRow
        label="Cómo se confirmó"
        options={CONFIRMATIONS}
        value={confirmation}
        onChange={setConfirmation}
      />

      {error && <Notice>{error}</Notice>}

      <ActionButton
        label={busy ? "Registrando…" : "Registrar entrega"}
        disabled={!ready || busy}
        onClick={submit}
      />

      <TickerStrip>El donante ve esta foto · los nombres no se publican</TickerStrip>
    </Phone>
  );
}
