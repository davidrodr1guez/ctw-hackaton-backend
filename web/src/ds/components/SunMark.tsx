import React from "react";

export type SunMarkSize = "sm" | "md" | "lg";

export interface SunMarkProps {
  /** Rendered size. `sm` for inline stamps, `lg` for the brand lockup. */
  size?: SunMarkSize;
  /** Draw at reduced opacity — used for un-earned stamps and watermarks. */
  dim?: boolean;
  /** Paint the mark in the inverted ink (white), for use on black surfaces. */
  invert?: boolean;
}

const PX: Record<SunMarkSize, number> = { sm: 18, md: 28, lg: 44 };
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * The house mark: a small sun with radiating strokes. Used as the brand glyph,
 * as the stamp in `StampCard`, and as the watermark inside `MemberCard`.
 */
export function SunMark({ size = "md", dim = false, invert = false }: SunMarkProps) {
  const px = PX[size];
  const cls = ["k-sun", dim && "k-sun--dim", invert && "k-sun--invert"]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className={cls}
      width={px}
      height={px}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="4.5" stroke="currentColor" strokeWidth="1.6" />
      {RAYS.map((deg) => (
        <line
          key={deg}
          x1="16"
          y1="8.5"
          x2="16"
          y2="2.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          transform={`rotate(${deg} 16 16)`}
        />
      ))}
    </svg>
  );
}
