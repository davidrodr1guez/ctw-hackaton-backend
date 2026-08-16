import { requireActor } from "@/server/auth";
import { arriveLote, loteDto } from "@/domain/lote";
import { field, readCustodyPhoto } from "@/server/photo";
import { jsonError, jsonOk, HttpError } from "@/server/errors";

/** Momento 2 — llega y se cuenta contra lo que salió. El faltante exige nota. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req, "volunteer");
    const { id } = await ctx.params;
    const form = await req.formData();
    const { evidenceId, sha256 } = await readCustodyPhoto(form);

    let counts: { productType: string; arrivedQty: number }[];
    try {
      counts = JSON.parse(field(form, "counts") || "[]");
    } catch {
      throw new HttpError(400, "conteo_invalido");
    }
    if (!Array.isArray(counts)) throw new HttpError(400, "conteo_invalido");

    const lote = await arriveLote({
      loteId: id,
      actorId: actor.id,
      counts,
      note: field(form, "note"),
      evidenceId,
      evidenceHash: sha256,
    });
    return jsonOk(loteDto(lote));
  } catch (e) {
    return jsonError(e);
  }
}
