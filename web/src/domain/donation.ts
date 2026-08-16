import { HttpError } from "@/server/errors";
import { newId, store } from "@/server/db/store";
import type { Donation } from "@/domain/types";

export function openDonation(input: {
  donorId: string;
  requestId: string;
  hintProductType?: string;
}): Donation {
  const request = store.requests.get(input.requestId);
  if (!request || request.status !== "open") throw new HttpError(404, "solicitud_no_encontrada");
  if (input.hintProductType) {
    const product = store.productTypes.get(input.hintProductType);
    if (!product || !product.active) throw new HttpError(400, "tipo_invalido");
    const item = store.itemsFor(input.requestId).find((i) => i.productType === input.hintProductType);
    if (!item) throw new HttpError(400, "tipo_no_en_solicitud");
  }
  const donation: Donation = {
    id: newId(),
    requestId: input.requestId,
    donorId: input.donorId,
    hintProductType: input.hintProductType,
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
  d.status = "cancelled";
  d.cancelledAt = new Date().toISOString();
  return d;
}

export function donationDto(d: Donation) {
  return {
    id: d.id,
    requestId: d.requestId,
    hintProductType: d.hintProductType ?? null,
    registeredQty: d.registeredQty,
    status: d.status,
  };
}
