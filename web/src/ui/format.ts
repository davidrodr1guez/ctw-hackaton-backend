/** Edad legible de un ISO timestamp: "hace 2 h", "hace 3 d". */
export function ago(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "recién";
  const min = Math.floor(ms / 60000);
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.floor(h / 24)} d`;
}

/** Fecha corta para sellos y pies de foto: "14 mar · 11:05". */
export function stamp(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const date = d.toLocaleDateString("es-CO", { day: "numeric", month: "short" });
  const time = d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  return `${date} · ${time}`;
}

/** Acorta un hash a la forma que usa el sistema: "0x8f…c21". */
export function shortHash(hash?: string | null): string {
  if (!hash) return "";
  return hash.length <= 12 ? hash : `${hash.slice(0, 4)}…${hash.slice(-3)}`;
}

/** "1 unidad" / "3 unidades" — sin el "1 unidades" que delata la plantilla. */
export function plural(n: number, singular: string, pluralForm = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : pluralForm}`;
}

/** Concuerda el verbo con la cantidad: "falta 1 unidad" / "faltan 3 unidades". */
export function faltan(n: number, singular: string, pluralForm = `${singular}s`): string {
  return `${n === 1 ? "falta" : "faltan"} ${plural(n, singular, pluralForm)}`;
}

export const KIT_LABEL: Record<string, string> = {
  alimentacion: "Alimentación",
  aseo: "Aseo",
  invalido: "No reconocido",
};
