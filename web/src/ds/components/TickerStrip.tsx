import React from "react";

export interface TickerStripProps {
  /** The line of text. Rendered uppercase in the micro tracked face. */
  children: React.ReactNode;
}

/**
 * A full-width strip of micro tracked text used to close a screen or separate
 * two blocks — the typographic equivalent of a rule.
 */
export function TickerStrip({ children }: TickerStripProps) {
  return <div className="k-ticker">{children}</div>;
}
