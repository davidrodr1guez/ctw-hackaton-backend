"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Block, NeedEntry, PageHead, TickerStrip } from "@/ds";
import { api, errorMessage, type KitRequest, type ProductType } from "@/ui/api";
import { KIT_LABEL, ago, faltan } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";
import { useMe } from "@/ui/useMe";
import { EntityPanel } from "@/ui/EntityPanel";

export default function SolicitudesPage() {
  const router = useRouter();
  const { me, loading } = useMe();
  const [requests, setRequests] = useState<KitRequest[] | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !me) router.replace("/login");
  }, [loading, me, router]);

  useEffect(() => {
    if (!me) return;
    api.solicitudes().then(setRequests).catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [me]);

  async function registrar(requestId: string, productType: string) {
    setBusy(`${requestId}:${productType}`);
    setError("");
    try {
      const donation = await api.abrirLlegada({ requestId, productType });
      router.push(`/donar/${donation.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(null);
    }
  }

  if (loading || !me) {
    return (
      <Phone tabs={false}>
        <Loading />
      </Phone>
    );
  }

  if (me.role === "entity") {
    return (
      <Phone role="entity">
        <PageHead title="Solicitudes" reference={`${requests?.length ?? 0} publicadas`} />
        <EntityPanel requests={requests} kitLabel={KIT_LABEL} />
        <ActionButton label="Publicar necesidad" onClick={() => router.push("/solicitudes/nueva")} />
      </Phone>
    );
  }

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;

  return (
    <Phone role="donor">
      <PageHead title="Qué falta" reference="Llévalo al centro de acopio" />
      {error && <Notice>{error}</Notice>}
      {!requests ? (
        <Loading />
      ) : requests.length === 0 ? (
        <Block footnote="Cuando una entidad publique una necesidad, aparece aquí.">
          <div className="app-notice">No hay solicitudes abiertas.</div>
        </Block>
      ) : (
        requests.map((r) => (
          <Block
            key={r.id}
            title={`${KIT_LABEL[r.kit] ?? r.kit} · ${r.kitCount} kits`}
            footnote="Toca un producto para registrarlo en el centro. El cupo no se reserva."
          >
            {r.items.map((i) => {
              const coverage = i.ceiling > 0 ? (i.registeredUnits / i.ceiling) * 100 : 0;
              const cerrada = r.status !== "open" || i.remaining <= 0;
              const key = `${r.id}:${i.productType}`;
              return (
                <div
                  key={i.productType}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: cerrada || busy ? "default" : "pointer" }}
                  onClick={() => !cerrada && !busy && void registrar(r.id, i.productType)}
                  onKeyDown={(e) =>
                    !cerrada && !busy && e.key === "Enter" && void registrar(r.id, i.productType)
                  }
                >
                  <NeedEntry
                    kit={label(i.productType)}
                    zone={`${KIT_LABEL[r.kit] ?? r.kit} · máx. ${i.maxPerKit} por kit`}
                    urgency={cerrada ? "cerrada" : coverage < 50 ? "urgente" : "media"}
                    coverage={coverage}
                    detail={
                      cerrada
                        ? "Este producto ya cubrió el techo."
                        : busy === key
                          ? "Abriendo el registro…"
                          : `${faltan(i.remaining, "unidad", "unidades")} de ${i.ceiling}`
                    }
                    source={`${r.entity} · ${ago(r.createdAt)}`}
                  />
                </div>
              );
            })}
          </Block>
        ))
      )}
      <TickerStrip>El cupo se descuenta al registrar, no al ver el pedido</TickerStrip>
    </Phone>
  );
}
