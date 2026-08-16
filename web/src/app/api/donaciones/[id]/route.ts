import { requireActor } from "@/server/auth";
import { donationDto } from "@/domain/donation";
import { jsonError, jsonOk } from "@/server/errors";
import { store } from "@/server/db/store";
import { HttpError } from "@/server/errors";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireActor(req);
    const { id } = await ctx.params;
    const d = store.donations.get(id);
    if (!d) throw new HttpError(404, "donacion_no_encontrada");
    return jsonOk(donationDto(d));
  } catch (e) {
    return jsonError(e);
  }
}
