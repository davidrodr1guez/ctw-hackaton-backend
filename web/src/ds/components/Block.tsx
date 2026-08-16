import React from "react";

export interface BlockProps {
  /** Tracked uppercase label printed above the block's contents. */
  title?: string;
  /** Micro line closing the block on a hairline — the rule behind the content. */
  footnote?: string;
  children?: React.ReactNode;
}

/**
 * A white slab that holds rows, fields or a trace. The system's container for
 * anything list- or form-shaped; `MemberCard` and `TileButton` stay reserved for
 * the hero slots.
 */
export function Block({ title, footnote, children }: BlockProps) {
  return (
    <div className="k-block">
      {title && <div className="k-block__title">{title}</div>}
      {children}
      {footnote && <p className="k-block__footnote">{footnote}</p>}
    </div>
  );
}
