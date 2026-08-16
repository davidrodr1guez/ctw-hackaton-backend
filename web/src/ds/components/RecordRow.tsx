import React from "react";

export interface RecordRowProps {
  /** Main line, e.g. "Kit de higiene ×20". */
  title: string;
  /** Supporting line under the title. */
  meta?: string;
  /** Tracked index printed in the left gutter, e.g. "01". */
  index?: string;
  /** Right-aligned value or state, e.g. "Verificado" or "78". */
  status?: string;
  /** Carry the status in full ink instead of muted — the row needs attention. */
  flag?: boolean;
  onClick?: () => void;
}

/**
 * One hairline-separated row inside a `Block`: inventory lines, collection
 * points, counts against a manifest.
 */
export function RecordRow({ title, meta, index, status, flag, onClick }: RecordRowProps) {
  return (
    <div className="k-record" onClick={onClick}>
      {index && <span className="k-record__index">{index}</span>}
      <span className="k-record__body">
        <span className="k-record__title">{title}</span>
        {meta && <span className="k-record__meta">{meta}</span>}
      </span>
      {status && (
        <span className={`k-record__status${flag ? " k-record__status--flag" : ""}`}>
          {status}
        </span>
      )}
    </div>
  );
}
