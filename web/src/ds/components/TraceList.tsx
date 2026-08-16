import React from "react";

export interface TraceListProps {
  /** A stack of `TraceEntry` elements, oldest first. */
  children: React.ReactNode;
}

/** The chain of custody, top to bottom. Draws the rail its entries hang from. */
export function TraceList({ children }: TraceListProps) {
  return <div className="k-trace">{children}</div>;
}
