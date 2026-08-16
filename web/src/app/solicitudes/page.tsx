"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Block, NeedEntry, PageHead, TickerStrip } from "@/ds";
import { api, errorMessage, type KitRequest, type ProductType } from "@/ui/api";
import { KIT_LABEL, ago, faltan, plural } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";
import { useMe } from "@/ui/useMe";
import { EntityPanel } from "@/ui/EntityPanel";

export default function SolicitudesPage() {
  const router = useRouter();
  const { me, loading } = useMe();
  const [requests, setRequests] = useState<KitRequest[] | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !me) router.replace("/login");
  }, [loading, me, router]);

  useEffect(() => {
    if (!me) return;
    api.solicitudes().then(setRequests).catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [me]);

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
        <PageHead title="Solicitudes" reference={plural(requests?.length ?? 0, "publicada", "publicadas")} />
        <EntityPanel requests={requests} kitLabel={KIT_LABEL} />
        <ActionButton label="Publicar necesidad" onClick={() => router.push("/solicitudes/nueva")} />
      </Phone>
    );
  }

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;

  return (
    <Phone role="donor">
      <PageHead title="Qué falta" reference="Necesidades abiertas" />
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
            title={`Kit de ${KIT_LABEL[r.kit] ?? r.kit} · ${r.kitCount} kits`}
            footnote="Toca un producto para declarar lo que vas a entregar."
          >
            {r.items.map((i) => {
              const coverage = i.ceiling > 0 ? (i.reservedUnits / i.ceiling) * 100 : 0;
              const cerrada = r.status !== "open" || i.remaining <= 0;
              return (
                <div
                  key={i.productType}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: cerrada ? "default" : "pointer" }}
                  onClick={() =>
                    !cerrada && router.push(`/donar/nueva?requestId=${r.id}&productType=${i.productType}`)
                  }
                  onKeyDown={(e) =>
                    !cerrada &&
                    e.key === "Enter" &&
                    router.push(`/donar/nueva?requestId=${r.id}&productType=${i.productType}`)
                  }
                >
                  <NeedEntry
                    kit={label(i.productType)}
                    zone={`Kit de ${KIT_LABEL[r.kit] ?? r.kit} · máx. ${i.maxPerKit} por kit`}
                    urgency={cerrada ? "cerrada" : coverage < 50 ? "urgente" : "media"}
                    coverage={coverage}
                    detail={
                      cerrada
                        ? "El techo de esta solicitud ya se cubrió. Ya no se recibe."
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
      <TickerStrip>Las cifras las publica la entidad · esta app solo las muestra</TickerStrip>
    </Phone>
  );
}
