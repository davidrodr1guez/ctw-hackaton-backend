import { HttpError } from "@/server/errors";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX = 8 * 1024 * 1024;

export function sniffMime(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function validateImage(bytes: Buffer, declaredMime?: string): string {
  if (!bytes.length) throw new HttpError(400, "imagen_vacia");
  if (bytes.length > MAX) throw new HttpError(400, "imagen_demasiado_grande");
  const mime = sniffMime(bytes);
  if (!mime || !ALLOWED.has(mime)) throw new HttpError(400, "imagen_no_conforme");
  if (declaredMime && declaredMime !== "application/octet-stream" && !ALLOWED.has(declaredMime)) {
    throw new HttpError(400, "imagen_no_conforme");
  }
  return mime;
}
