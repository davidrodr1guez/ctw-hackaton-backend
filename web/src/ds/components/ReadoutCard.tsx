import React from "react";

export interface ReadoutCardProps {
  /** Pill on the left, e.g. "IA · anomalía". */
  eyebrow?: string;
  /** What the model read, or the alert title. */
  label: string;
  /** Confidence, 0–100. */
  confidence: number;
  /** What it counted, e.g. ["12 jabones", "6 toallas"]. */
  items?: string[];
  /** Supporting sentence under the title. */
  note?: string;
  confirmLabel?: string;
  correctLabel?: string;
  onConfirm?: () => void;
  onCorrect?: () => void;
}

/**
 * Yellow IA card: the model's reading, or an anomaly. Colour is the warning;
 * a person still has to confirm before anything is a fact.
 */
export function ReadoutCard({
  eyebrow = "IA · lectura",
  label,
  confidence,
  items = [],
  note,
  confirmLabel = "Confirmar",
  correctLabel = "Corregir",
  onConfirm,
  onCorrect,
}: ReadoutCardProps) {
  const hasActions = Boolean(onConfirm || onCorrect);

  return (
    <div className="k-readout">
      <div className="k-readout__head">
        <span className="k-readout__pill">{eyebrow}</span>
        <span className="k-readout__confidence">{confidence}% de confianza</span>
      </div>
      <span className="k-readout__label">{label}</span>
      {items.length > 0 && (
        <ul className="k-readout__items">
          {items.map((i) => (
            <li key={i} className="k-readout__item">
              {i}
            </li>
          ))}
        </ul>
      )}
      {note && <p className="k-readout__note">{note}</p>}
      {hasActions && (
        <div className="k-readout__actions">
          {onConfirm && (
            <button type="button" className="k-readout__confirm" onClick={onConfirm}>
              {confirmLabel}
            </button>
          )}
          {onCorrect && (
            <button type="button" className="k-readout__correct" onClick={onCorrect}>
              {correctLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
