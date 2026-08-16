import React from "react";

export interface ReadoutCardProps {
  /** What the model read from the photo, e.g. "Kit de aseo". */
  label: string;
  /** Confidence, 0–100, printed as a figure. */
  confidence: number;
  /** What it counted, e.g. ["12 jabones", "6 toallas"]. */
  items?: string[];
  /** The rule the person accepts by confirming. */
  note?: string;
  confirmLabel?: string;
  correctLabel?: string;
  onConfirm?: () => void;
  onCorrect?: () => void;
}

/**
 * The model's reading of an evidence photo, on the ink surface — and the two
 * ways out of it. The reading is never committed without a person choosing.
 */
export function ReadoutCard({
  label,
  confidence,
  items = [],
  note,
  confirmLabel = "Confirmar",
  correctLabel = "Corregir",
  onConfirm,
  onCorrect,
}: ReadoutCardProps) {
  return (
    <div className="k-readout">
      <div className="k-readout__eyebrow">Lectura automática</div>
      <div className="k-readout__head">
        <span className="k-readout__label">{label}</span>
        <span className="k-readout__confidence">{confidence}%</span>
      </div>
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
      <div className="k-readout__actions">
        <button type="button" className="k-readout__confirm" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className="k-readout__correct" onClick={onCorrect}>
          {correctLabel}
        </button>
      </div>
    </div>
  );
}
