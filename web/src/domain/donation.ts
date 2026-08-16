import { HttpError } from "@/server/errors";
import { remaining } from "@/domain/techo";
import { newId, store } from "@/server/db/store";
import type { Donation } from "@/domain/types";

export function declareDonation(input: {
  donorId: string;
  requestId: string;
  productType: string;
  quantity: number;
}): Donation {
  if (input.quantity < 1) throw new HttpError(400, "quantity_min_1");
  const request = store.requests.get(input.requestId);
  if (!request || request.status !== "open") throw new HttpError(404, "solicitud_no_encontrada");
  const product = store.productTypes.get(input.productType);
  if (!product || !product.active) throw new HttpError(400, "tipo_invalido");
  if (product.kit !== request.kit) throw new HttpError(400, "tipo_no_coincide_kit");
  const item = store.itemsFor(input.requestId).find((i) => i.productType === input.productType);
  if (!item) throw new HttpError(400, "tipo_no_en_solicitud");
  const rem = remaining(request.kitCount, item);
  if (input.quantity > rem) {
    throw new HttpError(409, "techo_agotado", "ceiling");
  }
  item.reservedUnits += input.quantity;
  const donation: Donation = {
    id: newId(),
    requestId: input.requestId,
    donorId: input.donorId,
    productType: input.productType,
    declaredQty: input.quantity,
    reservedQty: input.quantity,
    registeredQty: 0,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  store.donations.set(donation.id, donation);
  return donation;
}

export function cancelDonation(donationId: string, actorId: string): Donation {
  const d = store.donations.get(donationId);
  if (!d) throw new HttpError(404, "donacion_no_encontrada");
  if (d.donorId !== actorId) throw new HttpError(403, "forbidden");
  if (d.status !== "open") throw new HttpError(409, "donacion_no_abierta");
  const request = store.requests.get(d.requestId);
  const item = store.itemsFor(d.requestId).find((i) => i.productType === d.productType);
  if (request && item) {
    item.reservedUnits -= d.declaredQty - d.registeredQty;
  }
  d.status = "cancelled";
  d.cancelledAt = new Date().toISOString();
  return d;
}

export function donationDto(d: Donation) {
  return {
    id: d.id,
    requestId: d.requestId,
    productType: d.productType,
    declaredQty: d.declaredQty,
    registeredQty: d.registeredQty,
    remainingQty: d.status === "open" ? d.declaredQty - d.registeredQty : 0,
    status: d.status,
  };
}
