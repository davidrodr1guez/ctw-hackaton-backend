import React from "react";

export type ActionButtonTone = "ink" | "outline";

export interface ActionButtonProps {
  /** Label, rendered uppercase in the tracked face. */
  label: string;
  /** `ink` is the committing action; `outline` is the way out of it. */
  tone?: ActionButtonTone;
  disabled?: boolean;
  onClick?: () => void;
}

/**
 * The full-width action that commits a screen. `TileButton` opens a flow;
 * this closes one.
 */
export function ActionButton({ label, tone = "ink", disabled, onClick }: ActionButtonProps) {
  return (
    <button
      type="button"
      className={`k-action k-action--${tone}`}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
