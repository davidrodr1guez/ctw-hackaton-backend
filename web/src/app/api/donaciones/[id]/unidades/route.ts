import { requireActor } from "@/server/auth";
import { confirmUnit } from "@/domain/units";
import { jsonError, jsonOk } from "@/server/errors";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req, "donor");
    const { id } = await ctx.params;
    const body = (await req.json()) as {
      inferenceId?: string;
      action?: "confirm" | "correct_same_type" | "discard";
    };
    const result = await confirmUnit({
      donationId: id,
      actorId: actor.id,
      inferenceId: body.inferenceId ?? "",
      action: body.action ?? "confirm",
    });
    if ("discarded" in result) return jsonOk({ discarded: true });
    return jsonOk(
      {
        id: result.id,
        status: result.status,
        productType: result.productType,
        kit: result.kit,
        txHash: result.chainTx ?? null,
      },
      201,
    );
  } catch (e) {
    return jsonError(e);
  }
}
