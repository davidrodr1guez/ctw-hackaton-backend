import React from "react";

export type NeedUrgency = "urgente" | "media" | "cerrada";

export interface NeedEntryProps {
  /** Kit being requested, e.g. "Kit de higiene". */
  kit: string;
  /** Where it is needed, e.g. "Quibdó, Chocó". */
  zone: string;
  /** `cerrada` means the stage closed — the kit is no longer received. */
  urgency?: NeedUrgency;
  /** How much of the need is already covered, 0–100. */
  coverage?: number;
  /** Plain-language state, e.g. "Faltan 310 de 500 kits". */
  detail?: string;
  /** Who published the figure and when — needs are never this app's own numbers. */
  source?: string;
}

const LABEL: Record<NeedUrgency, string> = {
  urgente: "Urgente",
  media: "Media",
  cerrada: "Cerrada",
};

/**
 * A kit currently being requested. With no accent colour in the system, urgency
 * is carried by an inked label and the weight of the coverage rule — never by hue.
 */
export function NeedEntry({
  kit,
  zone,
  urgency = "media",
  coverage = 0,
  detail,
  source,
}: NeedEntryProps) {
  const pct = Math.max(0, Math.min(100, coverage));
  return (
    <div className={`k-need k-need--${urgency}`}>
      <div className="k-need__head">
        <span className="k-need__kit">{kit}</span>
        <span className={`k-need__flag k-need__flag--${urgency}`}>{LABEL[urgency]}</span>
      </div>
      <span className="k-need__zone">{zone}</span>
      <div className="k-need__rule">
        <div className="k-need__fill" style={{ width: `${pct}%` }} />
      </div>
      {detail && <span className="k-need__detail">{detail}</span>}
      {source && <span className="k-need__source">{source}</span>}
    </div>
  );
}
