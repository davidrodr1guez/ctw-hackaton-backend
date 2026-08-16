import { requireActor } from "@/server/auth";
import { jsonError, jsonOk } from "@/server/errors";
import { store } from "@/server/db/store";
import { HttpError } from "@/server/errors";
import { getUnitOnChain } from "@/server/registry";
import { loteDto } from "@/domain/lote";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireActor(req);
    const { id } = await ctx.params;
    const unit = store.units.get(id);
    if (!unit) throw new HttpError(404, "unidad_no_encontrada");
    const evidence = store.evidence.get(unit.evidenceId);
    const inference = store.inferences.get(unit.inferenceId);
    const anchor = getUnitOnChain(id);
    return jsonOk({
      fact: {
        unitId: unit.id,
        productType: unit.productType,
        kit: unit.kit,
        donationId: unit.donationId,
        requestId: unit.requestId,
        actorId: unit.donorId,
        registeredAt: unit.registeredAt,
        eventType: "unit_registered",
      },
      evidence: {
        sha256: evidence?.sha256,
        seal: evidence?.seal,
        geo: evidence?.geo ?? null,
        previewUrl: `/api/unidades/${id}/preview`,
      },
      inference: inference
        ? {
            id: inference.id,
            evidenceId: inference.evidenceId,
            proposedType: inference.proposedType,
            proposedKit: inference.proposedKit,
            confidence: inference.confidence,
            threshold: inference.threshold,
            modelId: inference.modelId,
            modelVersion: inference.modelVersion,
            outcome: inference.outcome,
            isFact: false as const,
          }
        : null,
      anchor: {
        txHash: unit.chainTx,
        verified: anchor.exists,
      },
      lote: unit.loteId && store.lotes.has(unit.loteId) ? loteDto(store.lotes.get(unit.loteId)!) : null,
    });
  } catch (e) {
    return jsonError(e);
  }
}
