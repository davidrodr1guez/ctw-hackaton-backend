import { login, sessionCookie } from "@/server/auth";
import { jsonError, jsonOk } from "@/server/errors";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const { actor, token } = login(body.email ?? "", body.password ?? "");
    const res = jsonOk({ id: actor.id, email: actor.email, role: actor.role });
    res.headers.set("Set-Cookie", sessionCookie(token));
    return res;
  } catch (e) {
    return jsonError(e);
  }
}
