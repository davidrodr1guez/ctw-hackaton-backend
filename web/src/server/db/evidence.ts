import { encryptEvidence, sha256, storeEvidenceFile } from "@/domain/evidence";
import { newId, store } from "@/server/db/store";
import type { Evidence, Inference, InferenceOutcome, Kit } from "@/domain/types";

export function saveEvidence(bytes: Buffer, mime: string): Evidence {
  const hash = sha256(bytes);
  const existing = [...store.evidence.values()].find((e) => e.sha256 === hash);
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
