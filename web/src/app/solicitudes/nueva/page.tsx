"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Block, ChoiceRow, FieldRow, PageHead, RecordRow, TickerStrip } from "@/ds";
import { api, errorMessage, type Kit, type ProductType } from "@/ui/api";
import { KIT_LABEL, plural } from "@/ui/format";
import { Notice, Phone } from "@/ui/shell";

type KitFamily = Exclude<Kit, "invalido">;

export default function NuevaSolicitudPage() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [kit, setKit] = useState<KitFamily>("alimentacion");
  const [kitCount, setKitCount] = useState("10");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, []);

  /* Al cambiar de kit, lo escogido del kit anterior deja de aplicar:
     el backend rechaza items que no pertenecen al kit de la solicitud. */
  useEffect(() => {
    setPicked({});
  }, [kit]);

  const options = catalog.filter((c) => c.kit === kit);
  const count = Number(kitCount);
  const items = Object.entries(picked)
    .map(([productType, max]) => ({ productType, maxPerKit: Number(max) }))
    .filter((i) => i.maxPerKit >= 1);
  const valid = count >= 1 && items.length > 0;

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await api.crearSolicitud({ kit, kitCount: count, items });
      router.push("/solicitudes");
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <Phone role="entity">
      <PageHead title="Publicar necesidad" reference={valid ? plural(count * items.reduce((a, i) => a + i.maxPerKit, 0), "unidad", "unidades") : undefined} />

      <Block title="El kit" footnote="El techo por producto es kits × máximo por kit. Nadie puede reservar por encima de eso.">
        <ChoiceRow
          label="Tipo de kit"
          options={[KIT_LABEL.alimentacion, KIT_LABEL.aseo]}
          value={KIT_LABEL[kit]}
          onChange={(v) => setKit(v === KIT_LABEL.aseo ? "aseo" : "alimentacion")}
        />
        <FieldRow label="Cuántos kits" type="number" value={kitCount} onChange={setKitCount} />
      </Block>

      <Block
        title="Qué lleva cada kit"
        footnote="Escribe cuántas unidades de cada producto van en un kit. Deja en blanco lo que no pidas."
      >
        {options.map((p) => (
          <FieldRow
            key={p.code}
            label={p.label}
            type="number"
            value={picked[p.code] ?? ""}
            placeholder="0"
            onChange={(v) => setPicked((prev) => ({ ...prev, [p.code]: v }))}
          />
        ))}
      </Block>

      {items.length > 0 && (
        <Block title="Techo que vas a publicar">
          {items.map((i, n) => (
            <RecordRow
              key={i.productType}
              index={String(n + 1).padStart(2, "0")}
              title={catalog.find((c) => c.code === i.productType)?.label ?? i.productType}
              meta={`${i.maxPerKit} por kit × ${count} kits`}
              status={String(i.maxPerKit * count)}
            />
          ))}
        </Block>
      )}

      {error && <Notice>{error}</Notice>}

      <ActionButton label={busy ? "Publicando…" : "Publicar"} disabled={!valid || busy} onClick={submit} />
      <ActionButton label="Cancelar" tone="outline" onClick={() => router.push("/solicitudes")} />

      <TickerStrip>Lo que publiques aquí es lo que los donantes ven en «Qué falta»</TickerStrip>
    </Phone>
  );
}
