import { requireActor } from "@/server/auth";
import { loteDto } from "@/domain/lote";
import { jsonError, jsonOk, HttpError } from "@/server/errors";
import { store } from "@/server/db/store";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireActor(req);
    const { id } = await ctx.params;
    const lote = store.lotes.get(id);
    if (!lote) throw new HttpError(404, "lote_no_encontrado");
    return jsonOk(loteDto(lote));
  } catch (e) {
    return jsonError(e);
  }
}
