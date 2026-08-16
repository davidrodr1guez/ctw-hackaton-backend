import React from "react";

export interface CapsuleControlProps {
  /** Left glyph. Defaults to the three-dot "more" mark. */
  leftIcon?: React.ReactNode;
  /** Right glyph. Defaults to the target "close" mark. */
  rightIcon?: React.ReactNode;
  /** Fired when the left half is pressed. */
  onLeftClick?: () => void;
  /** Fired when the right half is pressed. */
  onRightClick?: () => void;
  /** Accessible label for the left half. */
  leftLabel?: string;
  /** Accessible label for the right half. */
  rightLabel?: string;
}

/**
 * The two-up pill that floats at the top-right of a screen — a divided capsule
 * carrying a "more" action and a "close" action.
 */
export function CapsuleControl({
  leftIcon,
  rightIcon,
  onLeftClick,
  onRightClick,
  leftLabel = "More",
  rightLabel = "Close",
}: CapsuleControlProps) {
  return (
    <div className="k-capsule">
      <button
        type="button"
        className="k-capsule__half"
        onClick={onLeftClick}
        aria-label={leftLabel}
      >
        {leftIcon ?? <span className="k-capsule__dots" aria-hidden="true" />}
      </button>
      <span className="k-capsule__divider" aria-hidden="true" />
      <button
        type="button"
        className="k-capsule__half"
        onClick={onRightClick}
        aria-label={rightLabel}
      >
        {rightIcon ?? <span className="k-capsule__target" aria-hidden="true" />}
      </button>
    </div>
  );
}
