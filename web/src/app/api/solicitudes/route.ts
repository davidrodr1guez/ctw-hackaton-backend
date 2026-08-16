import { requireActor } from "@/server/auth";
import { jsonError, jsonOk, HttpError } from "@/server/errors";
import { createRequest, requestDto } from "@/server/db/requests";
import { isDonationKit } from "@/domain/kits";
import { store } from "@/server/db/store";

export async function GET(req: Request) {
  try {
    requireActor(req);
    return jsonOk([...store.requests.values()].map(requestDto));
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    const actor = requireActor(req, "entity");
    const body = (await req.json()) as {
      kit?: string;
      kitCount?: number;
      items?: { productType: string; maxPerKit: number }[];
    };
    if (body.kit && !isDonationKit(body.kit)) throw new HttpError(400, "kit_invalido");
    const created = createRequest({
      entityId: actor.id,
      kit: body.kit && isDonationKit(body.kit) ? body.kit : "alimentacion",
      kitCount: body.kitCount ?? 0,
      items: body.items ?? [],
    });
    return jsonOk(created, 201);
  } catch (e) {
    return jsonError(e);
  }
}
