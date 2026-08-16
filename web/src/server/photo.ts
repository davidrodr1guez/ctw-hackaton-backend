import { validateImage } from "@/domain/image-policy";
import { parseGeo, type GeoPoint } from "@/domain/geo";
import { saveEvidence } from "@/server/db/evidence";
import { HttpError } from "@/server/errors";

/**
 * La foto que sella un momento de custodia. A diferencia de la de una unidad,
 * esta no pasa por el modelo: nadie clasifica un camión — solo se guarda
 * cifrada y se queda su sello, que es lo único que viaja on-chain.
 *
 * El sello ata la foto al lugar donde se tomó. Si el dispositivo no entregó
 * posición, el sello es la huella de la foto sola: vale más una evidencia sin
 * coordenadas que ninguna evidencia.
 */
export async function readCustodyPhoto(
  form: FormData
): Promise<{ evidenceId: string; sha256: string; seal: string; geo?: GeoPoint }> {
  const photo = form.get("photo");
  if (!(photo instanceof File)) throw new HttpError(400, "foto_requerida");
  const bytes = Buffer.from(await photo.arrayBuffer());
  const mime = validateImage(bytes, photo.type);
  const evidence = saveEvidence(bytes, mime, readGeo(form));
  return {
    evidenceId: evidence.id,
    sha256: evidence.sha256,
    seal: evidence.seal,
    geo: evidence.geo,
  };
}

/** Las coordenadas que el navegador adjuntó al disparar la foto. */
export function readGeo(form: FormData): GeoPoint | undefined {
  return parseGeo({
    lat: form.get("lat"),
    lon: form.get("lon"),
    accuracyM: form.get("accuracyM"),
    capturedAt: form.get("capturedAt"),
  });
}

export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
