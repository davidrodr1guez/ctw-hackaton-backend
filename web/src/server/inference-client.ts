import { classifyWithClip, type ClassifyResult } from "@/server/vision";

export type { ClassifyResult };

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
  if (process.env.CTW_STUB_INFERENCE === "1") {
    return stubFromFilename(filename);
  }
  return classifyWithClip(bytes);
}
