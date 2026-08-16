import crypto from "node:crypto";
import { store } from "@/server/db/store";
import { getUnitOnChain } from "@/server/registry";
import { HttpError } from "@/server/errors";

export function verifyUnit(unitId: string) {
  const unit = store.units.get(unitId);
  if (!unit) throw new HttpError(404, "unidad_no_encontrada");
  const evidence = store.evidence.get(unit.evidenceId);
  if (!evidence) throw new HttpError(404, "evidencia_no_encontrada");
  const onChain = getUnitOnChain(unitId);
  const actorHash = crypto.createHash("sha256").update(unit.donorId).digest("hex");
  const hashMatches = onChain.exists && onChain.evidenceHash === evidence.sha256;
  return {
    onChain: onChain.exists,
    hashMatches,
    publicRecordHasPhoto: false as const,
    evidenceHash: evidence.sha256,
    actorHash,
  };
}
