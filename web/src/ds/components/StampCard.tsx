import React from "react";
import { SunMark } from "./SunMark";

export interface StampCardProps {
  /** Card label, e.g. "Stamp card". */
  title: string;
  /** How many stamps have been earned. */
  earned: number;
  /** How many stamps complete the card. */
  total: number;
}

/**
 * The loyalty punch card: a black strip of sun stamps with an `earned/total`
 * counter on the right. Earned stamps are solid, the rest sit dimmed.
 */
export function StampCard({ title, earned, total }: StampCardProps) {
  const slots = Array.from({ length: total }, (_, i) => i < earned);

  return (
    <div className="k-stamp-card">
      <div className="k-stamp-card__title">{title}</div>
      <div className="k-stamp-card__row">
        <div className="k-stamp-card__stamps">
          {slots.map((filled, i) => (
            <SunMark key={i} size="md" invert dim={!filled} />
          ))}
        </div>
        <div className="k-stamp-card__count">
          {earned}/{total}
        </div>
      </div>
    </div>
  );
}
