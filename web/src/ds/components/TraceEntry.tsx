import React from "react";

export type TraceEntryState = "done" | "current" | "pending";

export interface TraceEntryProps {
  /** Tracked step number, kept for assistive tech. */
  step: string;
  /** What happened, e.g. "Donación registrada". */
  title: string;
  /** Where, e.g. "Bogotá · Chapinero". */
  place?: string;
  /** When, e.g. "12 mar · 09:14". */
  timestamp?: string;
  /** Who registered it. */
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
 * One link in the chain. Done is teal, current is a glowing orange, pending
 * sits grey — colour is the state.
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
  const meta = [timestamp, place].filter(Boolean).join(" · ");

  return (
    <div className={`k-trace-entry k-trace-entry--${state}`}>
      <span className="k-trace-entry__rail" aria-hidden="true">
        <span className="k-trace-entry__dot" />
        <span className="k-trace-entry__line" />
      </span>
      <div className="k-trace-entry__body">
        <span className="k-trace-entry__title">
          <span className="k-trace-entry__sr">{`Paso ${step}. `}</span>
          {title}
        </span>
        {meta && <span className="k-trace-entry__meta">{meta}</span>}
        {actor && <span className="k-trace-entry__meta">{actor}</span>}
        {showEvidence &&
          (evidenceSrc ? (
            <img className="k-trace-entry__proof" src={evidenceSrc} alt="" />
          ) : (
            <span className="k-trace-entry__proof k-trace-entry__proof--empty">
              Sin foto
            </span>
          ))}
        {seal && <span className="k-trace-entry__seal">{seal}</span>}
      </div>
    </div>
  );
}
