import { encryptEvidence, sha256, storeEvidenceFile } from "@/domain/evidence";
import { sealHash } from "@/domain/geo";
import { newId, store } from "@/server/db/store";
import type { Evidence, GeoPoint, Inference, InferenceOutcome, Kit } from "@/domain/types";

/**
 * Guarda la foto y devuelve su registro.
 *
 * La misma foto tomada en dos lugares son dos hechos distintos, así que lo que
 * deduplica es el sello —foto más lugar— y no solo los píxeles. El archivo
 * cifrado sí se comparte: se escribe por huella de foto.
 */
export function saveEvidence(bytes: Buffer, mime: string, geo?: GeoPoint): Evidence {
  const hash = sha256(bytes);
  const seal = sealHash(hash, geo);
  const existing = [...store.evidence.values()].find((e) => e.seal === seal);
  if (existing) return existing;
  const encrypted = encryptEvidence(bytes);
  const cipherPath = storeEvidenceFile(hash, encrypted);
  const row: Evidence = {
    id: newId(),
    sha256: hash,
    cipherPath,
    mime,
    byteSize: bytes.length,
    createdAt: new Date().toISOString(),
    geo,
    seal,
  };
  store.evidence.set(row.id, row);
  return row;
}

export function saveInference(input: {
  donationId: string;
  evidenceId: string;
  modelId: string;
  modelVersion: string;
  threshold: number;
  proposedType: string | null;
  proposedKit: Kit;
  confidence: number;
  outcome: InferenceOutcome;
}): Inference {
  const row: Inference = {
    id: newId(),
    ...input,
    createdAt: new Date().toISOString(),
  };
  store.inferences.set(row.id, row);
  return row;
}
