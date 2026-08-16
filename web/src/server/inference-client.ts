import { env } from "@/server/env";
import type { InferenceOutcome, Kit } from "@/domain/types";

export type ClassifyResult = {
  modelId: string;
  modelVersion: string;
  threshold: number;
  proposedType: string | null;
  proposedKit: Kit;
  confidence: number;
  outcome: InferenceOutcome;
};

function stubFromFilename(filename?: string): ClassifyResult {
  const name = (filename ?? "").toLowerCase();
  const base = {
    modelId: "clip-vit-base-patch32",
    modelVersion: "openai/clip-vit-base-patch32",
    threshold: 0.8,
  };
  if (name.includes("low_lentejas") || name.includes("low-lentejas")) {
    return { ...base, proposedType: "lentejas", proposedKit: "alimentacion", confidence: 0.4, outcome: "low_confidence" };
  }
  if (name.includes("lentejas")) {
    return { ...base, proposedType: "lentejas", proposedKit: "alimentacion", confidence: 0.91, outcome: "suggestion" };
  }
  if (name.includes("jabon") || name.includes("jabón")) {
    return { ...base, proposedType: "jabon", proposedKit: "aseo", confidence: 0.9, outcome: "suggestion" };
  }
  if (name.includes("blur") || name.includes("unusable")) {
    return { ...base, proposedType: null, proposedKit: "invalido", confidence: 0, outcome: "unusable" };
  }
  return { ...base, proposedType: null, proposedKit: "invalido", confidence: 0.95, outcome: "invalid" };
}

export async function classifyPhoto(bytes: Buffer, filename?: string): Promise<ClassifyResult> {
  if (process.env.CTW_STUB_INFERENCE !== "0") {
    return stubFromFilename(filename);
  }
  const form = new FormData();
  const blob = new Blob([new Uint8Array(bytes)]);
  form.append("photo", blob, filename ?? "photo.jpg");
  const res = await fetch(`${env.inferenceUrl}/classify`, {
    method: "POST",
    body: form,
  });
  if (res.status === 400) {
    const err = new Error("imagen_no_conforme") as Error & { status: number };
    err.status = 400;
    throw err;
  }
  if (!res.ok) throw new Error(`inference_error_${res.status}`);
  return (await res.json()) as ClassifyResult;
}
