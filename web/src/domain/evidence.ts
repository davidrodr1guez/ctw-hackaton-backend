import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { env } from "@/server/env";

const ALGO = "aes-256-gcm";

function key(): Buffer {
  const raw = env.evidenceKey;
  return Buffer.from(raw.slice(0, 64), "hex");
}

export function sha256(bytes: Buffer): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

export function encryptEvidence(bytes: Buffer): Buffer {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key(), iv);
  const enc = Buffer.concat([cipher.update(bytes), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]);
}

export function decryptEvidence(payload: Buffer): Buffer {
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const enc = payload.subarray(28);
  const decipher = crypto.createDecipheriv(ALGO, key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]);
}

export function storeEvidenceFile(sha: string, encrypted: Buffer): string {
  const dir = path.resolve(process.cwd(), "..", "data", "evidence");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${sha}.bin`);
  fs.writeFileSync(file, encrypted);
  return file;
}
