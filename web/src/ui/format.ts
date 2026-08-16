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

export function stamp(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const date = d.toLocaleDateString("es-CO", { day: "numeric", month: "short" });
  const time = d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  return `${date} · ${time}`;
}

export function shortHash(hash?: string | null): string {
  if (!hash) return "";
  if (hash.length <= 12) return hash;
  if (hash.startsWith("0x")) return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  return `${hash.slice(0, 4)}...${hash.slice(-4)}`;
}

export function plural(n: number, singular: string, pluralForm = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : pluralForm}`;
}

export function faltan(n: number, singular: string, pluralForm = `${singular}s`): string {
  return `${n === 1 ? "falta" : "faltan"} ${plural(n, singular, pluralForm)}`;
}

/** "4.609700, -74.081700 · ±12 m" — el lugar como lo lee el donante. */
export function formatFix(fix: { lat: number; lon: number; accuracyM: number }): string {
  return `${fix.lat.toFixed(6)}, ${fix.lon.toFixed(6)} · ±${Math.round(fix.accuracyM)} m`;
}

export const KIT_LABEL: Record<string, string> = {
  alimentacion: "Alimentación",
  aseo: "Aseo",
  ropa: "Ropa",
  bebe: "Bebé",
  abrigo: "Abrigo",
  invalido: "No reconocido",
};

export const KIT_OPTIONS = ["Alimentación", "Aseo", "Ropa", "Bebé", "Abrigo"] as const;

export function kitFromLabel(label: string): keyof typeof KIT_LABEL {
  const found = Object.entries(KIT_LABEL).find(([, v]) => v === label);
  return (found?.[0] as keyof typeof KIT_LABEL) ?? "alimentacion";
}
