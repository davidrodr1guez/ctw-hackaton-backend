import { requireActor } from "@/server/auth";
import { cancelDonation, donationDto } from "@/domain/donation";
import { jsonError, jsonOk } from "@/server/errors";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req, "donor");
    const { id } = await ctx.params;
    const d = cancelDonation(id, actor.id);
    return jsonOk(donationDto(d));
  } catch (e) {
    return jsonError(e);
  }
}
