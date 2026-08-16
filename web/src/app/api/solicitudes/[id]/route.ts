import { requireActor } from "@/server/auth";
import { jsonError, jsonOk } from "@/server/errors";
import { requestDto } from "@/server/db/requests";
import { store } from "@/server/db/store";
import { HttpError } from "@/server/errors";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireActor(req);
    const { id } = await ctx.params;
    const row = store.requests.get(id);
    if (!row) throw new HttpError(404, "solicitud_no_encontrada");
    return jsonOk(requestDto(row));
  } catch (e) {
    return jsonError(e);
  }
}
