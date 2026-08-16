import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CATALOG } from "@/server/db/store";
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

const INVALID_PROMPTS = [
  "a chair",
  "a person",
  "a smartphone",
  "a car",
  "an animal",
  "a random object that is not food or a hygiene product",
];

const THRESHOLD = 0.8;

type ZeroShot = (
  image: string,
  labels: string[],
) => Promise<{ labels: string[]; scores: number[] }[] | { labels: string[]; scores: number[] }>;

let pipe: ZeroShot | null = null;

async function getPipe(): Promise<ZeroShot> {
  if (pipe) return pipe;
  const { pipeline, env } = await import("@huggingface/transformers");
  env.cacheDir = path.join(process.cwd(), ".cache", "transformers");
  env.allowLocalModels = false;
  const loaded = await pipeline("zero-shot-image-classification", "Xenova/clip-vit-base-patch32");
  pipe = loaded as unknown as ZeroShot;
  return pipe;
}

function extFor(bytes: Buffer): string {
  if (bytes[0] === 0x89) return ".png";
  if (bytes.toString("ascii", 0, 4) === "RIFF") return ".webp";
  return ".jpg";
}

export async function classifyWithClip(bytes: Buffer): Promise<ClassifyResult> {
  const labels: string[] = [];
  const promptToCode = new Map<string, string>();
  for (const product of CATALOG.filter((p) => p.active)) {
    for (const prompt of product.clipPrompts) {
      labels.push(prompt);
      promptToCode.set(prompt, product.code);
    }
  }
  const invalidSet = new Set(INVALID_PROMPTS);
  labels.push(...INVALID_PROMPTS);

  const tmp = path.join(os.tmpdir(), `ctw-vision-${Date.now()}-${Math.random().toString(16).slice(2)}${extFor(bytes)}`);
  fs.writeFileSync(tmp, bytes);
  try {
    const classifier = await getPipe();
    const raw = await classifier(tmp, labels);
    const result = Array.isArray(raw) ? raw[0] : raw;
    const scored = result.labels.map((label, i) => ({ label, score: result.scores[i] ?? 0 }));

    const typeScore = new Map<string, number>();
    let invalidScore = 0;
    for (const { label, score } of scored) {
      if (invalidSet.has(label)) {
        invalidScore = Math.max(invalidScore, score);
        continue;
      }
      const code = promptToCode.get(label);
      if (!code) continue;
      typeScore.set(code, Math.max(typeScore.get(code) ?? 0, score));
    }

    let bestCode: string | null = null;
    let bestScore = 0;
    for (const [code, score] of typeScore) {
      if (score > bestScore) {
        bestCode = code;
        bestScore = score;
      }
    }

    const confidence =
      bestScore + invalidScore > 0 ? bestScore / (bestScore + invalidScore) : 0;
    const product = bestCode ? CATALOG.find((p) => p.code === bestCode) : undefined;
    const wins = Boolean(product && bestScore > invalidScore);

    if (!wins || !product) {
      return {
        modelId: "clip-vit-base-patch32",
        modelVersion: "Xenova/clip-vit-base-patch32",
        threshold: THRESHOLD,
        proposedType: null,
        proposedKit: "invalido",
        confidence,
        outcome: bestCode && confidence < 0.12 ? "unusable" : "invalid",
      };
    }

    return {
      modelId: "clip-vit-base-patch32",
      modelVersion: "Xenova/clip-vit-base-patch32",
      threshold: THRESHOLD,
      proposedType: product.code,
      proposedKit: product.kit,
      confidence,
      outcome: confidence >= THRESHOLD ? "suggestion" : "low_confidence",
    };
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
