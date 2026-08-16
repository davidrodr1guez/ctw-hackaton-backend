/** Lo que el navegador supo del lugar cuando se disparó la foto. */
export type Fix = {
  lat: number;
  lon: number;
  accuracyM: number;
  capturedAt: string;
};

/**
 * Pide la posición al navegador para acompañar una foto.
 *
 * Nunca lanza ni bloquea el registro: si el usuario niega el permiso, si el
 * dispositivo no tiene GPS o si tarda demasiado, devuelve `undefined` y la
 * evidencia se sella sin lugar. Registrar la donación importa más que ubicarla.
 */
export async function currentFix(timeoutMs = 8000): Promise<Fix | undefined> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return undefined;

  return new Promise((resolve) => {
    let settled = false;
    const done = (fix?: Fix) => {
      if (settled) return;
      settled = true;
      resolve(fix);
    };

    // El timeout propio del navegador no siempre dispara; este sí.
    const timer = setTimeout(() => done(undefined), timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timer);
        done({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
          capturedAt: new Date(pos.timestamp).toISOString(),
        });
      },
      () => {
        clearTimeout(timer);
        done(undefined);
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 30_000 }
    );
  });
}

/** Adjunta el punto a un formulario de captura, si lo hay. */
export function appendFix(form: FormData, fix?: Fix): void {
  if (!fix) return;
  form.set("lat", String(fix.lat));
  form.set("lon", String(fix.lon));
  form.set("accuracyM", String(fix.accuracyM));
  form.set("capturedAt", fix.capturedAt);
}
