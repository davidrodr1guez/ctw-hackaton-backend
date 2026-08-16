import crypto from "node:crypto";
import { env } from "@/server/env";
import { store } from "@/server/db/store";
import type { Actor, Role } from "@/domain/types";
import { HttpError } from "@/server/errors";

const COOKIE = "ctw_session";

type Session = { actorId: string; role: Role; email: string };

function sign(payload: string): string {
  return crypto.createHmac("sha256", env.authSecret).update(payload).digest("hex");
}

export function encodeSession(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  const expected = sign(payload);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
  } catch {
    return null;
  }
}

export function sessionCookie(token: string): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax`;
}

export function clearSessionCookie(): string {
  return `${COOKIE}=; Path=/; HttpOnly; Max-Age=0`;
}

export function readSession(req: Request): Session | null {
  const header = req.headers.get("cookie") ?? "";
  const match = header.split(";").map((s) => s.trim()).find((s) => s.startsWith(`${COOKIE}=`));
  const token = match?.slice(COOKIE.length + 1);
  return decodeSession(token);
}

export function requireActor(req: Request, role?: Role): Actor {
  const session = readSession(req);
  if (!session) throw new HttpError(401, "no_autenticado");
  const actor = store.actors.get(session.actorId);
  if (!actor) throw new HttpError(401, "no_autenticado");
  if (role && actor.role !== role) throw new HttpError(403, "forbidden");
  return actor;
}

export function login(email: string, password: string): { actor: Actor; token: string } {
  const actor = [...store.actors.values()].find((a) => a.email === email);
  if (!actor || !store.verifyPassword(actor, password)) {
    throw new HttpError(401, "credenciales_invalidas");
  }
  const token = encodeSession({ actorId: actor.id, role: actor.role, email: actor.email });
  return { actor, token };
}

/** NextAuth-compatible credentials authorize (used by route handlers). */
export const authConfig = {
  providers: ["credentials"],
  callbacks: { session: ({ actor }: { actor: Actor }) => ({ id: actor.id, role: actor.role }) },
};
