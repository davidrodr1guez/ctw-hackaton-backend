import crypto from "node:crypto";

/**
 * Dónde se tomó una foto. Llega del navegador (`navigator.geolocation`), así
 * que conviene ser honestos sobre qué prueba y qué no: un cliente puede mentir
 * sobre su posición. Lo que el sistema garantiza no es que el teléfono
 * estuviera ahí, sino que *lo que se declaró* al momento de sellar no se puede
 * cambiar después — porque viaja dentro de la huella que va a la cadena.
 *
 * Esa distinción importa en un producto de transparencia: prometer más que eso
 * sería el mismo pecado que decimos combatir.
 */
export type GeoPoint = {
  lat: number;
  lon: number;
  /** Radio de incertidumbre en metros que reportó el dispositivo. */
  accuracyM: number;
  capturedAt: string;
};

/** Más allá de esto no es una lectura de GPS, es ruido. */
const MAX_ACCURACY_M = 100_000;

function finite(value: unknown): number | undefined {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Lee un punto de un formulario. Devuelve `undefined` cuando no viene —la
 * posición es opcional, no toda captura la tiene— y solo falla hacia
 * `undefined` cuando viene mal formada: una foto sin coordenadas sigue siendo
 * evidencia válida, y perderla por un GPS que no fijó sería peor.
 */
export function parseGeo(input: {
  lat?: unknown;
  lon?: unknown;
  accuracyM?: unknown;
  capturedAt?: unknown;
}): GeoPoint | undefined {
  const lat = finite(input.lat);
  const lon = finite(input.lon);
  const accuracyM = finite(input.accuracyM);
  if (lat === undefined || lon === undefined || accuracyM === undefined) return undefined;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return undefined;
  if (accuracyM <= 0 || accuracyM > MAX_ACCURACY_M) return undefined;

  const raw = typeof input.capturedAt === "string" ? input.capturedAt : "";
  const parsed = raw ? new Date(raw) : new Date();
  const capturedAt = Number.isNaN(parsed.getTime()) ? new Date() : parsed;

  return {
    lat: round(lat, 6),
    lon: round(lon, 6),
    accuracyM: round(accuracyM, 1),
    capturedAt: capturedAt.toISOString(),
  };
}

function round(value: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/**
 * La forma canónica del punto. Es lo que se hashea, así que tiene que ser
 * estable: mismos números, misma cadena, siempre.
 */
export function canonicalGeo(geo: GeoPoint): string {
  return [geo.lat.toFixed(6), geo.lon.toFixed(6), geo.accuracyM.toFixed(1), geo.capturedAt].join(";");
}

/**
 * El sello que viaja on-chain: la huella de la foto y la del lugar, atadas.
 *
 * Sin posición devuelve la huella de la foto tal cual, que es lo que anclaban
 * los registros anteriores — así una unidad sellada antes de que existiera este
 * módulo sigue verificando contra la cadena sin tocar nada.
 */
export function sealHash(photoSha256: string, geo?: GeoPoint): string {
  if (!geo) return photoSha256;
  return crypto.createHash("sha256").update(`${photoSha256}|${canonicalGeo(geo)}`).digest("hex");
}

/** "4.609700, -74.081700 · ±12 m" — para mostrarle al donante dónde fue. */
export function formatGeo(geo: GeoPoint): string {
  return `${geo.lat.toFixed(6)}, ${geo.lon.toFixed(6)} · ±${Math.round(geo.accuracyM)} m`;
}
