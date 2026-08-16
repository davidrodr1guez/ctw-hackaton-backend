"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ActionButton, Block, FieldRow, PageHead, RecordRow, TickerStrip } from "@/ds";
import { api, errorMessage, type Inventory, type Lote, type ProductType } from "@/ui/api";
import { plural } from "@/ui/format";
import { PhotoFrame } from "@/ui/PhotoFrame";
import { Loading, Notice, Phone } from "@/ui/shell";

const DESTINATIONS = ["Quibdó, Chocó", "Manizales, Caldas", "Pereira, Risaralda"];

/**
 * 07 · Salida — el registro que sella lo que sale del acopio.
 *
 * El contenido no se edita aquí: el lote se armó con las unidades que ya tenían
 * prueba. Lo declarado sin foto se muestra marcado, para que quede claro qué se
 * queda y por qué.
 */
export default function CargaPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [lote, setLote] = useState<Lote | null>(null);
  const [pending, setPending] = useState<Inventory["pending"]>([]);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [destination, setDestination] = useState(DESTINATIONS[0]);
  const [vehiclePlate, setPlate] = useState("");
  const [carrier, setCarrier] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.lote(id).then(setLote).catch((e) => setError(errorMessage(e)));
    api.lotes().then((r) => setPending(r.inventory.pending)).catch(() => setPending([]));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [id]);

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;
  const ready = Boolean(photo && vehiclePlate.trim() && carrier.trim() && destination);

  async function seal() {
    if (!photo) return;
    setBusy(true);
    setError("");
    try {
      await api.sellarLote(id, { destination, vehiclePlate, carrier, photo });
      router.push(`/lotes/${id}/llegada`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (!lote) {
    return (
      <Phone role="volunteer">
        <PageHead title="Cargar lote" />
        {error ? <Notice>{error}</Notice> : <Loading />}
      </Phone>
    );
  }

  if (lote.status !== "open") {
    return (
      <Phone role="volunteer">
        <PageHead title="Cargar lote" reference={lote.code} />
        <Block title="Ya salió" footnote="Al sellar, el lote queda cerrado. Un cambio exige registro nuevo.">
          <RecordRow title={lote.destination ?? "—"} meta={`Placa ${lote.vehiclePlate ?? "—"}`} status="Sellado" />
        </Block>
        <ActionButton label="Ir a la llegada" onClick={() => router.push(`/lotes/${id}/llegada`)} />
      </Phone>
    );
  }

  return (
    <Phone role="volunteer">
      <PageHead title="Cargar lote" reference={lote.code} />

      <Block title="Contenido del lote" footnote="Solo viaja lo que ya tiene foto confirmada.">
        {lote.lines.map((l, n) => (
          <RecordRow
            key={l.productType}
            index={String(n + 1).padStart(2, "0")}
            title={label(l.productType)}
            meta={`${plural(l.sentQty, "unidad", "unidades")} · ${plural(l.donors, "donante", "donantes")}`}
            status="Verificado"
          />
        ))}
        {pending.map((p, n) => (
          <RecordRow
            key={`p-${p.productType}`}
            index={String(lote.lines.length + n + 1).padStart(2, "0")}
            title={label(p.productType)}
            meta={`${plural(p.units, "unidad", "unidades")} · ${plural(p.donors, "donante", "donantes")}`}
            status="Sin foto"
            flag
          />
        ))}
      </Block>

      <Block title="Transporte">
        <FieldRow label="Placa del vehículo" value={vehiclePlate} onChange={setPlate} placeholder="WGX-482" />
        <FieldRow
          label="Destino"
          type="select"
          value={destination}
          options={DESTINATIONS}
          onChange={setDestination}
        />
        <FieldRow label="Responsable del transporte" value={carrier} onChange={setCarrier} placeholder="Nombre" />
      </Block>

      <PhotoFrame
        file={photo}
        onPick={setPhoto}
        busy={busy}
        hint="Toma la foto con el camión cargado y la puerta abierta, antes de sellar."
        caption="Foto de salida"
      />

      {error && <Notice>{error}</Notice>}

      <ActionButton
        label={busy ? "Sellando…" : "Sellar carga y salir"}
        disabled={!ready || busy}
        onClick={seal}
      />

      <TickerStrip>Al sellar, el lote queda cerrado · un cambio exige registro nuevo</TickerStrip>
    </Phone>
  );
}
