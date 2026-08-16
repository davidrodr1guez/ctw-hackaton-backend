import { requireActor } from "@/server/auth";
import { declareDonation, donationDto } from "@/domain/donation";
import { jsonError, jsonOk } from "@/server/errors";
import { store } from "@/server/db/store";

/** Las donaciones del donante autenticado, la más reciente primero. */
export async function GET(req: Request) {
  try {
    const actor = requireActor(req, "donor");
    const mine = [...store.donations.values()]
      .filter((d) => d.donorId === actor.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(donationDto);
    return jsonOk(mine);
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    const actor = requireActor(req, "donor");
    const body = (await req.json()) as {
      requestId?: string;
      productType?: string;
      quantity?: number;
    };
    const donation = declareDonation({
      donorId: actor.id,
      requestId: body.requestId ?? "",
      productType: body.productType ?? "",
      quantity: Number(body.quantity),
    });
    return jsonOk(donationDto(donation), 201);
  } catch (e) {
    return jsonError(e);
  }
}
