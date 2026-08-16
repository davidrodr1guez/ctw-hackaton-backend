import React from "react";

export interface PageHeadProps {
  /** Screen title, e.g. "Cargar lote". */
  title: string;
  /** Quiet reference on the right, e.g. a lot or donation id. */
  reference?: string;
}

/**
 * Interior-screen title under the brand lockup. Small, not a second wordmark.
 */
export function PageHead({ title, reference }: PageHeadProps) {
  return (
    <div className="k-pagehead">
      <span className="k-pagehead__title">{title}</span>
      {reference && <span className="k-pagehead__ref">{reference}</span>}
    </div>
  );
}
