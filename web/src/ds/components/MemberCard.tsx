import React from "react";
import { SunMark } from "./SunMark";

export interface MemberCardStat {
  /** Stat name, e.g. "Points". */
  label: string;
  /** Stat value, e.g. "0" or "LV —". */
  value: string;
}

export interface MemberCardProps {
  /** Tier name in the title face, e.g. "VIP". */
  tier: string;
  /** Right-aligned caption, e.g. "Membership card". */
  caption?: string;
  /** Ghosted brand text printed across the card body. */
  watermark?: string;
  /** Stat pairs along the bottom edge. Three reads best. */
  stats?: MemberCardStat[];
  /** Show the QR affordance at the bottom right. */
  showQr?: boolean;
}

/**
 * The membership card: a white slab with the tier set large, a ghosted brand
 * watermark behind it, and the member's stats printed along the bottom edge.
 */
export function MemberCard({
  tier,
  caption,
  watermark,
  stats = [],
  showQr = true,
}: MemberCardProps) {
  return (
    <div className="k-member-card">
      <div className="k-member-card__head">
        <span className="k-member-card__tier">{tier}</span>
        {caption && <span className="k-member-card__caption">{caption}</span>}
      </div>

      {watermark && (
        <div className="k-member-card__watermark" aria-hidden="true">
          <SunMark size="lg" />
          <span className="k-member-card__watermark-text">{watermark}</span>
        </div>
      )}

      <div className="k-member-card__foot">
        <div className="k-member-card__stats">
          {stats.map((s) => (
            <span key={s.label} className="k-member-card__stat">
              <span className="k-member-card__stat-label">{s.label}</span>
              <span className="k-member-card__stat-value">{s.value}</span>
            </span>
          ))}
        </div>
        {showQr && <span className="k-member-card__qr" aria-hidden="true" />}
      </div>
    </div>
  );
}
