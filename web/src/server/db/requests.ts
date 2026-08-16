import { store } from "@/server/db/store";
import type { KitRequest, RequestItem } from "@/domain/types";
import { ceiling, remaining } from "@/domain/techo";
import { newId } from "@/server/db/store";
import { HttpError } from "@/server/errors";

export function requestDto(req: KitRequest) {
  const items = store.itemsFor(req.id).map((item) => itemDto(req.kitCount, item));
  return {
    id: req.id,
    kit: req.kit,
    kitCount: req.kitCount,
    status: req.status,
    // Una necesidad nunca es una cifra anónima: dice quién la publicó y cuándo.
    entity: store.actors.get(req.entityId)?.email ?? "entidad",
    createdAt: req.createdAt,
    items,
  };
}

export function itemDto(kitCount: number, item: RequestItem) {
  const ceil = ceiling(kitCount, item.maxPerKit);
  return {
    productType: item.productType,
    maxPerKit: item.maxPerKit,
    ceiling: ceil,
    reservedUnits: item.reservedUnits,
    registeredUnits: item.registeredUnits,
    remaining: remaining(kitCount, item),
  };
}

export function createRequest(input: {
  entityId: string;
  kit: "alimentacion" | "aseo";
  kitCount: number;
  items: { productType: string; maxPerKit: number }[];
}) {
  if (input.kitCount < 1) throw new HttpError(400, "kit_count");
  if (!input.items.length) throw new HttpError(400, "items_required");
  for (const it of input.items) {
    const p = store.productTypes.get(it.productType);
    if (!p || p.kit !== input.kit) throw new HttpError(400, "item_kit_mismatch");
    if (it.maxPerKit < 1) throw new HttpError(400, "max_per_kit");
  }
  const id = newId();
  const req: KitRequest = {
    id,
    entityId: input.entityId,
    kit: input.kit,
    kitCount: input.kitCount,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  store.requests.set(id, req);
  for (const it of input.items) {
    const itemId = newId();
    store.items.set(itemId, {
      id: itemId,
      requestId: id,
      productType: it.productType,
      maxPerKit: it.maxPerKit,
      reservedUnits: 0,
      registeredUnits: 0,
    });
  }
  return requestDto(req);
}
