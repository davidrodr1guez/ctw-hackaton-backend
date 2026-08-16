import { HttpError } from "@/server/errors";
import { remaining } from "@/domain/techo";
import { newId, store } from "@/server/db/store";
import { registerUnitOnChain } from "@/server/registry";
import type { RegisteredUnit } from "@/domain/types";

export async function confirmUnit(input: {
  donationId: string;
  actorId: string;
  inferenceId: string;
  action: "confirm" | "correct_same_type" | "discard";
}): Promise<RegisteredUnit | { discarded: true }> {
  const donation = store.donations.get(input.donationId);
  if (!donation) throw new HttpError(404, "donacion_no_encontrada");
  if (donation.donorId !== input.actorId) throw new HttpError(403, "forbidden");
  if (donation.status !== "open") throw new HttpError(409, "donacion_no_abierta");
  if (input.action === "discard") return { discarded: true };

  const inference = store.inferences.get(input.inferenceId);
  if (!inference || inference.donationId !== donation.id) {
    throw new HttpError(404, "inferencia_no_encontrada");
  }
  if (inference.outcome === "invalid" || inference.outcome === "unusable") {
    throw new HttpError(409, "inferencia_no_registrable");
  }
  if (!inference.proposedType) throw new HttpError(409, "tipo_ausente");
  const product = store.productTypes.get(inference.proposedType);
  if (!product) throw new HttpError(400, "tipo_invalido");

  const request = store.requests.get(donation.requestId);
  if (!request || request.status !== "open") throw new HttpError(409, "solicitud_cerrada");
  const item = store.itemsFor(donation.requestId).find((i) => i.productType === product.code);
  if (!item) throw new HttpError(409, "tipo_no_en_solicitud");
  if (remaining(request.kitCount, item) <= 0) {
    throw new HttpError(409, "techo_agotado", "ceiling");
  }

  const evidence = store.evidence.get(inference.evidenceId);
  if (!evidence) throw new HttpError(404, "evidencia_no_encontrada");
  // Aquí se compara la huella de la foto, no el sello: la evidencia deduplica
  // por foto y lugar porque dos capturas son dos hechos, pero una unidad es un
  // objeto físico. La misma foto tomada en otra parte sigue siendo el mismo
  // paquete de lentejas, y contarlo dos veces es justo lo que hay que impedir.
  const dup = [...store.units.values()].find(
    (u) => u.status === "registered" && store.evidence.get(u.evidenceId)?.sha256 === evidence.sha256,
  );
  if (dup) throw new HttpError(409, "huella_duplicada");

  const unit: RegisteredUnit = {
    id: newId(),
    donationId: donation.id,
    requestId: donation.requestId,
    donorId: donation.donorId,
    productType: product.code,
    kit: product.kit,
    evidenceId: evidence.id,
    inferenceId: inference.id,
    humanAction: input.action === "correct_same_type" ? "correct_same_type" : "confirm",
    status: "pending_anchor",
  };
  store.units.set(unit.id, unit);

  try {
    const anchored = await registerUnitOnChain({
      unitId: unit.id,
      donationId: donation.id,
      requestId: donation.requestId,
      evidenceHash: evidence.seal,
      actorId: donation.donorId,
    });
    unit.status = "registered";
    unit.chainTx = anchored.txHash;
    unit.registeredAt = anchored.registeredAt;
    donation.registeredQty += 1;
    item.registeredUnits += 1;
    store.anchors.set(unit.id, {
      unitId: unit.id,
      eventType: "unit_registered",
      evidenceHash: evidence.seal,
      actorHash: "",
      registeredAt: anchored.registeredAt,
      txHash: anchored.txHash,
      logIndex: 0,
    });
    return unit;
  } catch (err) {
    throw err instanceof HttpError ? err : new HttpError(409, "ancla_fallida");
  }
}
