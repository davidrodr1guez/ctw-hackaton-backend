import React from "react";

export interface WordmarkProps {
  /** Brand name. Rendered as given — the lockup is lowercase "trazo". */
  name: string;
  /** Role pill next to the name, e.g. "GESTOR". */
  badge?: string;
  /** Quiet line under the lockup, only on screens without a role. */
  descriptor?: string;
  /** Micro legal line under the lockup. */
  legal?: string;
}

/**
 * Brand lockup: bold lowercase name and an optional yellow role pill,
 * matching the header of every Trazo screen.
 */
export function Wordmark({ name, badge, descriptor, legal }: WordmarkProps) {
  return (
    <div className="k-wordmark">
      <div className="k-wordmark__row">
        <h1 className="k-wordmark__name">{name}</h1>
        {badge && <span className="k-wordmark__badge">{badge}</span>}
      </div>
      {descriptor && <div className="k-wordmark__descriptor">{descriptor}</div>}
      {legal && <div className="k-wordmark__legal">{legal}</div>}
    </div>
  );
}
