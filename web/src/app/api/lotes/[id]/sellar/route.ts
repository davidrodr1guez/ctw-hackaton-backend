import { requireActor } from "@/server/auth";
import { loteDto, sealLote } from "@/domain/lote";
import { field, readCustodyPhoto } from "@/server/photo";
import { jsonError, jsonOk } from "@/server/errors";

/** Momento 1 — el lote sale del acopio. Después de esto el contenido no se toca. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req, "volunteer");
    const { id } = await ctx.params;
    const form = await req.formData();
    const { evidenceId, sha256 } = await readCustodyPhoto(form);

    const lote = await sealLote({
      loteId: id,
      actorId: actor.id,
      destination: field(form, "destination"),
      vehiclePlate: field(form, "vehiclePlate"),
      carrier: field(form, "carrier"),
      evidenceId,
      evidenceHash: sha256,
    });
    return jsonOk(loteDto(lote));
  } catch (e) {
    return jsonError(e);
  }
}
