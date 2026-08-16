import React from "react";

export type TraceEntryState = "done" | "current" | "pending";

export interface TraceEntryProps {
  /** Tracked step number in the rail, e.g. "02". */
  step: string;
  /** What happened, e.g. "Recibida en el centro de acopio". */
  title: string;
  /** Where, e.g. "Éxito Poblado · Medellín". */
  place?: string;
  /** When, e.g. "11 mar · 10:24". */
  timestamp?: string;
  /** Who registered it, e.g. "Registró: Laura M.". */
  actor?: string;
  state?: TraceEntryState;
  /** Photo evidence. Show the slot with no `src` to make a missing proof visible. */
  evidenceSrc?: string;
  /** Render the evidence slot at all — a pending step normally shouldn't. */
  showEvidence?: boolean;
  /** The immutable record id, e.g. "0x8f…c21". */
  seal?: string;
}

/**
 * One link in the chain. A done step carries a solid inked number, the current
 * one is boxed, and a pending step sits faint — state is weight, not colour.
 */
export function TraceEntry({
  step,
  title,
  place,
  timestamp,
  actor,
  state = "pending",
  evidenceSrc,
  showEvidence,
  seal,
}: TraceEntryProps) {
  return (
    <div className={`k-trace-entry k-trace-entry--${state}`}>
      <span className="k-trace-entry__rail" aria-hidden="true">
        <span className="k-trace-entry__step">{step}</span>
        <span className="k-trace-entry__line" />
      </span>
      <div className="k-trace-entry__body">
        <span className="k-trace-entry__title">{title}</span>
        {place && <span className="k-trace-entry__meta">{place}</span>}
        {timestamp && <span className="k-trace-entry__meta">{timestamp}</span>}
        {actor && <span className="k-trace-entry__meta">{actor}</span>}
        {showEvidence &&
          (evidenceSrc ? (
            <img className="k-trace-entry__proof" src={evidenceSrc} alt="" />
          ) : (
            <span className="k-trace-entry__proof k-trace-entry__proof--empty">
              Sin foto
            </span>
          ))}
        {seal && <span className="k-trace-entry__seal">Sello {seal}</span>}
      </div>
    </div>
  );
}
