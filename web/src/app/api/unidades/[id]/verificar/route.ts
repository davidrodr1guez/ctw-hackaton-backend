import { requireActor } from "@/server/auth";
import { verifyUnit } from "@/domain/verify";
import { jsonError, jsonOk } from "@/server/errors";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    requireActor(req);
    const { id } = await ctx.params;
    return jsonOk(verifyUnit(id));
  } catch (e) {
    return jsonError(e);
  }
}
