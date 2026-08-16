import React from "react";

export interface WordmarkProps {
  /** The brand name, set in the tracked display face. Rendered uppercase. */
  name: string;
  /** Second line under the name, e.g. a category word. Rendered uppercase. */
  descriptor?: string;
  /** Micro legal line under the lockup, e.g. "COPYRIGHT © ACME BRAND". */
  legal?: string;
}

/**
 * The brand lockup that opens a home screen: oversized tracked name, a small
 * descriptor beneath it, and an optional micro legal line.
 */
export function Wordmark({ name, descriptor, legal }: WordmarkProps) {
  return (
    <div className="k-wordmark">
      <h1 className="k-wordmark__name">{name}</h1>
      {descriptor && <div className="k-wordmark__descriptor">{descriptor}</div>}
      {legal && <div className="k-wordmark__legal">{legal}</div>}
    </div>
  );
}
