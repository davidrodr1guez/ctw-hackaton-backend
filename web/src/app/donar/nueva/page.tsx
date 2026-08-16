"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ActionButton, Block, ChoiceRow, FieldRow, PageHead, TickerStrip } from "@/ds";
import { api, errorMessage, type KitRequest, type ProductType } from "@/ui/api";
import { KIT_LABEL } from "@/ui/format";
import { Loading, Notice, Phone } from "@/ui/shell";

function DeclararForm() {
  const router = useRouter();
  const params = useSearchParams();
  const requestId = params.get("requestId") ?? "";

  const [request, setRequest] = useState<KitRequest | null>(null);
  const [catalog, setCatalog] = useState<ProductType[]>([]);
  const [productType, setProductType] = useState(params.get("productType") ?? "");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!requestId) return;
    api.solicitud(requestId).then(setRequest).catch((e) => setError(errorMessage(e)));
    api.catalogo().then(setCatalog).catch(() => setCatalog([]));
  }, [requestId]);

  const label = (code: string) => catalog.find((c) => c.code === code)?.label ?? code;
  const item = request?.items.find((i) => i.productType === productType) ?? null;
  const qty = Number(quantity);
  const overCeiling = item ? qty > item.remaining : false;
  const valid = Boolean(requestId && productType) && qty >= 1 && !overCeiling;

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const donation = await api.declararDonacion({ requestId, productType, quantity: qty });
      router.push(`/donar/${donation.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  if (!requestId) {
    return (
      <Phone role="donor">
        <PageHead title="Registrar donación" />
        <Notice>Entra desde una necesidad en «Qué falta».</Notice>
        <ActionButton label="Ver qué falta" tone="outline" onClick={() => router.push("/solicitudes")} />
      </Phone>
    );
  }

  return (
    <Phone role="donor">
      <PageHead title="Registrar donación" reference={request ? `${request.kitCount} kits` : undefined} />

      {!request ? (
        <Loading />
      ) : (
        <Block
          title={`Kit de ${KIT_LABEL[request.kit] ?? request.kit}`}
          footnote="Esto es lo que declaras. Cada unidad se confirma con su foto en el paso siguiente."
        >
          <ChoiceRow
            label="Producto"
            options={request.items.map((i) => label(i.productType))}
            value={productType ? label(productType) : undefined}
            onChange={(chosen) => {
              const found = request.items.find((i) => label(i.productType) === chosen);
              if (found) setProductType(found.productType);
            }}
          />
          <FieldRow
            label="Unidades"
            type="number"
            value={quantity}
            onChange={setQuantity}
            hint={
              item
                ? `Quedan ${item.remaining} de ${item.ceiling} en el techo de esta solicitud.`
                : "Escoge primero el producto."
            }
          />
        </Block>
      )}

      {overCeiling && item && (
        <Notice>Solo quedan {item.remaining} unidades de cupo. Baja la cantidad.</Notice>
      )}
      {error && <Notice>{error}</Notice>}

      <ActionButton
        label={busy ? "Reservando…" : "Continuar a la evidencia"}
        disabled={!valid || busy}
        onClick={submit}
      />
      <ActionButton label="Cancelar" tone="outline" onClick={() => router.push("/solicitudes")} />

      <TickerStrip>Declarar reserva cupo · el hecho llega con la foto</TickerStrip>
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
      <DeclararForm />
    </Suspense>
  );
}
