import React from "react";

export type BlockTone = "light" | "dark";

export interface BlockProps {
  /** Tracked uppercase label printed above the block's contents. */
  title?: string;
  /** Micro line closing the block on a hairline — the rule behind the content. */
  footnote?: string;
  /** `dark` is the charcoal timeline slab; `light` is the white form/list slab. */
  tone?: BlockTone;
  children?: React.ReactNode;
}

/**
 * A rounded slab that holds rows, fields or a trace. Dark for the journey,
 * light for forms and lists.
 */
export function Block({ title, footnote, tone = "light", children }: BlockProps) {
  return (
    <div className={`k-block k-block--${tone}`}>
      {title && <div className="k-block__title">{title}</div>}
      {children}
      {footnote && <p className="k-block__footnote">{footnote}</p>}
    </div>
  );
}
