"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ActionButton, Block, PageHead, TickerStrip } from "@/ds";
import { api, errorMessage, type KitRequest } from "@/ui/api";
import { KIT_LABEL } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";

function AbrirLlegada() {
  const router = useRouter();
  const params = useSearchParams();
  const requestId = params.get("requestId") ?? "";
  const productType = params.get("productType") ?? "";
  const [request, setRequest] = useState<KitRequest | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!requestId) return;
    api.solicitud(requestId).then(setRequest).catch((e) => setError(errorMessage(e)));
  }, [requestId]);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const donation = await api.abrirLlegada({ requestId, productType: productType || undefined });
      router.push(`/donar/${donation.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (!requestId) {
    return (
      <Phone role="donor">
        <PageHead title="Registrar en el centro" />
        <Notice>Entra desde un producto en «Qué falta».</Notice>
        <ActionButton label="Ver qué falta" tone="outline" onClick={() => router.push("/solicitudes")} />
      </Phone>
    );
  }

  return (
    <Phone role="donor">
      <PageHead title="Registrar en el centro" reference={request ? `${request.kitCount} kits` : undefined} />
      {!request ? (
        <Loading />
      ) : (
        <Block
          title={`${KIT_LABEL[request.kit] ?? request.kit}`}
          footnote="No se reserva cupo. Cada foto confirmada descuenta una unidad del pedido."
        >
          <div className="app-notice">
            {productType
              ? `Vas a fotografiar ${productType}. Si el modelo lee otro producto del mismo pedido, también se puede registrar.`
              : "Fotografía cada unidad. El modelo propone la categoría."}
          </div>
        </Block>
      )}
      {error && <Notice>{error}</Notice>}
      <ActionButton label={busy ? "Abriendo…" : "Continuar a la evidencia"} disabled={busy} onClick={submit} />
      <ActionButton label="Cancelar" tone="outline" onClick={() => router.push("/solicitudes")} />
      <TickerStrip>El cupo se mueve al confirmar, no ahora</TickerStrip>
    </Phone>
  );
}

export default function DeclararPage() {
  return (
    <Suspense
      fallback={
        <Phone tabs={false}>
          <Loading />
        </Phone>
      }
    >
      <AbrirLlegada />
    </Suspense>
  );
}
