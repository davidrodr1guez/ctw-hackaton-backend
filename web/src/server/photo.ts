import { validateImage } from "@/domain/image-policy";
import { saveEvidence } from "@/server/db/evidence";
import { HttpError } from "@/server/errors";

/**
 * La foto que sella un momento de custodia. A diferencia de la de una unidad,
 * esta no pasa por el modelo: nadie clasifica un camión — solo se guarda
 * cifrada y se queda su huella, que es lo único que viaja on-chain.
 */
export async function readCustodyPhoto(form: FormData): Promise<{ evidenceId: string; sha256: string }> {
  const photo = form.get("photo");
  if (!(photo instanceof File)) throw new HttpError(400, "foto_requerida");
  const bytes = Buffer.from(await photo.arrayBuffer());
  const mime = validateImage(bytes, photo.type);
  const evidence = saveEvidence(bytes, mime);
  return { evidenceId: evidence.id, sha256: evidence.sha256 };
}

export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
