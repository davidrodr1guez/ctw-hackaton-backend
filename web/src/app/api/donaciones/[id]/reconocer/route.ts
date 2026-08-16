import { requireActor } from "@/server/auth";
import { validateImage } from "@/domain/image-policy";
import { saveEvidence, saveInference } from "@/server/db/evidence";
import { readGeo } from "@/server/photo";
import { classifyPhoto } from "@/server/inference-client";
import { jsonError, jsonOk } from "@/server/errors";
import { store } from "@/server/db/store";
import { HttpError } from "@/server/errors";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req, "donor");
    const { id } = await ctx.params;
    const donation = store.donations.get(id);
    if (!donation) throw new HttpError(404, "donacion_no_encontrada");
    if (donation.donorId !== actor.id) throw new HttpError(403, "forbidden");
    if (donation.status !== "open") {
      throw new HttpError(409, "donacion_no_abierta");
    }
    const form = await req.formData();
    const photo = form.get("photo");
    if (!(photo instanceof File)) throw new HttpError(400, "foto_requerida");
    const bytes = Buffer.from(await photo.arrayBuffer());
    const mime = validateImage(bytes, photo.type);
    const classified = await classifyPhoto(bytes, photo.name);
    const evidence = saveEvidence(bytes, mime, readGeo(form));
    const inference = saveInference({
      donationId: donation.id,
      evidenceId: evidence.id,
      ...classified,
    });
    return jsonOk({
      id: inference.id,
      evidenceId: evidence.id,
      proposedType: inference.proposedType,
      proposedKit: inference.proposedKit,
      confidence: inference.confidence,
      threshold: inference.threshold,
      modelId: inference.modelId,
      modelVersion: inference.modelVersion,
      outcome: inference.outcome,
      isFact: false as const,
    });
  } catch (e) {
    return jsonError(e);
  }
}
