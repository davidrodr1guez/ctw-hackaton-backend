import { requireActor } from "@/server/auth";
import { deliverLote, loteDto } from "@/domain/lote";
import { field, readCustodyPhoto } from "@/server/photo";
import { jsonError, jsonOk } from "@/server/errors";

/** Momento 3 — alguien recibe y el trazo se cierra. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req, "volunteer");
    const { id } = await ctx.params;
    const form = await req.formData();
    const { evidenceId, sha256 } = await readCustodyPhoto(form);

    const lote = await deliverLote({
      loteId: id,
      actorId: actor.id,
      deliveryPoint: field(form, "deliveryPoint"),
      families: Number(field(form, "families")),
      confirmation: field(form, "confirmation"),
      evidenceId,
      evidenceHash: sha256,
    });
    return jsonOk(loteDto(lote));
  } catch (e) {
    return jsonError(e);
  }
}
