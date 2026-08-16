import fs from "node:fs";
import { requireActor } from "@/server/auth";
import { decryptEvidence } from "@/domain/evidence";
import { jsonError, HttpError } from "@/server/errors";
import { store } from "@/server/db/store";

/**
 * La foto de una unidad, descifrada al vuelo. `unidades/[id]` ya publicaba
 * esta URL en `evidence.previewUrl`; aquí se cumple.
 *
 * Solo la ven el donante que la tomó y la entidad que pidió el kit: on-chain
 * viaja la huella, nunca la imagen, y la imagen no es pública.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const actor = requireActor(req);
    const { id } = await ctx.params;

    const unit = store.units.get(id);
    if (!unit) throw new HttpError(404, "unidad_no_encontrada");

    const request = store.requests.get(unit.requestId);
    const allowed = actor.id === unit.donorId || (request && actor.id === request.entityId);
    if (!allowed) throw new HttpError(403, "forbidden");

    const evidence = store.evidence.get(unit.evidenceId);
    if (!evidence || !fs.existsSync(evidence.cipherPath)) {
      throw new HttpError(404, "evidencia_no_encontrada");
    }

    const bytes = decryptEvidence(fs.readFileSync(evidence.cipherPath));
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": evidence.mime,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return jsonError(e);
  }
}
