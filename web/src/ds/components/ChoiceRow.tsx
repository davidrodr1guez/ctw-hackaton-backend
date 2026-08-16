import React from "react";

export interface ChoiceRowProps {
  /** Tracked uppercase label above the row. */
  label?: string;
  options: string[];
  /** The selected option — carried in solid ink. */
  value?: string;
  onChange?: (value: string) => void;
}

/**
 * Single-choice row of tracked pills — kit type, zone filter, how a delivery was
 * confirmed. The selection is inked; the rest sit outlined.
 */
export function ChoiceRow({ label, options, value, onChange }: ChoiceRowProps) {
  return (
    <div className="k-choice">
      {label && <span className="k-choice__label">{label}</span>}
      <div className="k-choice__options">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={`k-choice__option${o === value ? " k-choice__option--on" : ""}`}
            onClick={() => onChange?.(o)}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
