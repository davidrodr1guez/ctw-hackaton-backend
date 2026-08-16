"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Block, PageHead, RecordRow, TickerStrip } from "@/ds";
import { api, errorMessage, type Donation, type ProductType } from "@/ui/api";
import { Loading, Notice, Phone } from "@/ui/shell";
import { useMe } from "@/ui/useMe";

const STATUS: Record<Donation["status"], string> = {
  open: "Abierta",
  complete: "Completa",
  cancelled: "Cancelada",
};

export default function DonacionesPage() {
  const router = useRouter();
  const { me, loading } = useMe();
  const [rows, setRows] = useState<Donation[] | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !me) router.replace("/login");
  }, [loading, me, router]);

  useEffect(() => {
    if (!me) return;
    api.donaciones().then(setRows).catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [me]);

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;

  return (
    <Phone role="donor">
      <PageHead title="Mis donaciones" reference={rows ? `${rows.length}` : undefined} />
      {error && <Notice>{error}</Notice>}

      {!rows ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Block footnote="Cuando declares una donación, aparece aquí con su avance.">
          <div className="app-notice">Todavía no has donado.</div>
        </Block>
      ) : (
        <Block title="Historial" footnote="Toca una donación abierta para seguir fotografiando unidades.">
          {rows.map((d, n) => (
            <RecordRow
              key={d.id}
              index={String(n + 1).padStart(2, "0")}
              title={`${label(d.productType)} ×${d.declaredQty}`}
              meta={`${d.registeredQty} con prueba · ${d.remainingQty} por registrar`}
              status={STATUS[d.status]}
              flag={d.status === "open" && d.remainingQty > 0}
              onClick={() => d.status === "open" && router.push(`/donar/${d.id}`)}
            />
          ))}
        </Block>
      )}

      <ActionButton label="Ver qué falta" tone="outline" onClick={() => router.push("/solicitudes")} />
      <TickerStrip>Cada unidad tiene su foto, su huella y su sello</TickerStrip>
    </Phone>
  );
}
