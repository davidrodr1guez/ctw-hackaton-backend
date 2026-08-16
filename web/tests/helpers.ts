import { encodeSession } from "@/server/auth";
import { IDS, store } from "@/server/db/store";
import { POST as login } from "@/app/api/auth/login/route";

export const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

export const GIF = Buffer.from("GIF89a\x01\x00\x01\x00\x00\x00\x00", "binary");

export function reset() {
  store.reset("demo123");
}

export function donorCookie() {
  return `ctw_session=${encodeSession({ actorId: IDS.donor, role: "donor", email: "donante@demo.local" })}`;
}

export function entityCookie() {
  return `ctw_session=${encodeSession({ actorId: IDS.entity, role: "entity", email: "cruzroja@demo.local" })}`;
}

export async function loginDonor() {
  const res = await login(
    new Request("http://local/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "donante@demo.local", password: "demo123" }),
    }),
  );
  return res.headers.get("set-cookie") ?? donorCookie();
}

export function volunteerCookie() {
  return `ctw_session=${encodeSession({ actorId: IDS.volunteer, role: "volunteer", email: "voluntario@demo.local" })}`;
}

export function params(id: string) {
  return { params: Promise.resolve({ id }) };
}

/**
 * Deja `n` unidades registradas de un producto, listas para salir en un lote,
 * sin pasar por foto ni modelo — eso ya lo cubren los tests de unidades.
 */
export function seedRegisteredUnits(n: number, productType = "lentejas") {
  const ids: string[] = [];
  for (let i = 0; i < n; i += 1) {
    const id = `unit-${productType}-${i}`;
    store.units.set(id, {
      id,
      donationId: IDS.donation,
      requestId: IDS.request,
      donorId: IDS.donor,
      productType,
      kit: "alimentacion",
      evidenceId: `ev-${id}`,
      inferenceId: `inf-${id}`,
      humanAction: "confirm",
      status: "registered",
      registeredAt: new Date().toISOString(),
    });
    ids.push(id);
  }
  return ids;
}
