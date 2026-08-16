import fs from "node:fs";
import { requireActor } from "@/server/auth";
import { decryptEvidence } from "@/domain/evidence";
import { jsonError, HttpError } from "@/server/errors";
import { store } from "@/server/db/store";
import type { CustodyKind, Lote } from "@/domain/types";

const EVIDENCE_OF: Record<CustodyKind, (l: Lote) => string | undefined> = {
  departure: (l) => l.departureEvidenceId,
  arrival: (l) => l.arrivalEvidenceId,
  delivery: (l) => l.deliveryEvidenceId,
};

/**
 * La foto de un momento de custodia, descifrada al vuelo.
 *
 * La ve cualquiera con sesión: a diferencia de la foto de una unidad —que es
 * de un donante concreto— estas tres son el trazo del lote, y el donante tiene
 * que poder ver dónde terminó lo suyo. Aun así no salen nombres: la foto es
 * del camión, la bodega o la entrega, y on-chain solo va su huella.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string; kind: string }> }) {
  try {
    requireActor(req);
    const { id, kind } = await ctx.params;

    const pick = EVIDENCE_OF[kind as CustodyKind];
    if (!pick) throw new HttpError(404, "momento_desconocido");

    const lote = store.lotes.get(id);
    if (!lote) throw new HttpError(404, "lote_no_encontrado");

    const evidenceId = pick(lote);
    const evidence = evidenceId ? store.evidence.get(evidenceId) : undefined;
    if (!evidence || !fs.existsSync(evidence.cipherPath)) {
      throw new HttpError(404, "evidencia_no_encontrada");
    }

    const bytes = decryptEvidence(fs.readFileSync(evidence.cipherPath));
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: { "Content-Type": evidence.mime, "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    return jsonError(e);
  }
}
