"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Block, MemberCard, RecordRow, TickerStrip } from "@/ds";
import { api, errorMessage, type Inventory, type Lote, type ProductType } from "@/ui/api";
import { plural, stamp } from "@/ui/format";
import { Loading, Notice } from "@/ui/shell";

const STATUS: Record<Lote["status"], string> = {
  open: "Sin sellar",
  sealed: "En ruta",
  arrived: "En destino",
  delivered: "Entregado",
};

const NEXT: Record<Lote["status"], string> = {
  open: "carga",
  sealed: "llegada",
  arrived: "entrega",
  delivered: "entrega",
};

export function VolunteerHome() {
  const router = useRouter();
  const [lotes, setLotes] = useState<Lote[] | null>(null);
  const [inventory, setInventory] = useState<Inventory>({ ready: [], pending: [] });
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    api
      .lotes()
      .then((r) => {
        setLotes(r.lotes);
        setInventory(r.inventory);
      })
      .catch((e) => setError(errorMessage(e)));
  }

  useEffect(() => {
    load();
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, []);

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;
  const readyUnits = inventory.ready.reduce((a, r) => a + r.units, 0);

  async function open() {
    setBusy(true);
    setError("");
    try {
      const lote = await api.abrirLote();
      router.push(`/lotes/${lote.id}/carga`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (!lotes) return <Loading />;

  return (
    <>
      <MemberCard
        tone="orange"
        tier={String(readyUnits)}
        caption="Listas para salir"
        watermark="trazo"
        stats={[{ label: "Lotes", value: String(lotes.length) }]}
      />

      {inventory.ready.length > 0 ? (
        <Block title="En el acopio, con prueba" footnote="Abrir un lote se lleva todo esto.">
          {inventory.ready.map((r, n) => (
            <RecordRow
              key={r.productType}
              index={String(n + 1).padStart(2, "0")}
              title={label(r.productType)}
              meta={plural(r.donors, "donante", "donantes")}
              status={String(r.units)}
            />
          ))}
        </Block>
      ) : (
        <Block title="En el acopio, con prueba" footnote="Nada con foto confirmada esperando salir.">
          <div className="app-notice">Cuando se registre una unidad en el centro, aparece aquí.</div>
        </Block>
      )}

      {lotes.length > 0 && (
        <Block title="Lotes" footnote="Toca uno para seguir donde quedó.">
          {lotes.map((l) => (
            <RecordRow
              key={l.id}
              title={l.code}
              meta={
                l.status === "open"
                  ? `${plural(l.totalUnits, "unidad", "unidades")} · sin sellar`
                  : `${l.destination ?? "—"} · ${stamp(l.sealedAt ?? undefined)}`
              }
              status={STATUS[l.status]}
              flag={l.missingUnits > 0}
              onClick={() => router.push(`/lotes/${l.id}/${NEXT[l.status]}`)}
            />
          ))}
        </Block>
      )}

      {error && <Notice>{error}</Notice>}

      <ActionButton
        label={busy ? "Abriendo…" : "Abrir lote con lo que tiene prueba"}
        disabled={readyUnits === 0 || busy}
        onClick={open}
      />

      <TickerStrip>Sale del acopio · llega al destino · alguien recibe</TickerStrip>
    </>
  );
}
