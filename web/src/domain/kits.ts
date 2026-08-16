export const KITS = ["alimentacion", "aseo", "ropa", "bebe", "abrigo"] as const;

export type DonationKit = (typeof KITS)[number];

export const KIT_LABELS: Record<DonationKit, string> = {
  alimentacion: "Alimentación",
  aseo: "Aseo",
  ropa: "Ropa",
  bebe: "Bebé",
  abrigo: "Abrigo",
};

export function isDonationKit(value: string): value is DonationKit {
  return (KITS as readonly string[]).includes(value);
}
