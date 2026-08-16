import { requireActor } from "@/server/auth";
import { jsonError, jsonOk } from "@/server/errors";

export async function GET(req: Request) {
  try {
    const actor = requireActor(req);
    return jsonOk({ id: actor.id, email: actor.email, role: actor.role });
  } catch (e) {
    return jsonError(e);
  }
}
