import React from "react";

export interface PageHeadProps {
  /** Screen title, e.g. "Cargar lote". */
  title: string;
  /** Tracked micro reference printed on the right, e.g. a lot or donation id. */
  reference?: string;
}

/**
 * The interior-screen header: title on the left, a tracked reference code on the
 * right, closed by a hairline. `Wordmark` opens a home screen; this opens every
 * screen inside a flow.
 */
export function PageHead({ title, reference }: PageHeadProps) {
  return (
    <div className="k-pagehead">
      <span className="k-pagehead__title">{title}</span>
      {reference && <span className="k-pagehead__ref">{reference}</span>}
    </div>
  );
}
