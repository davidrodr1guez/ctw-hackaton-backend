import React from "react";

export interface ProofCardProps {
  /** Headline under the photo, e.g. "Entrega en Fundación Esperanza". */
  title: string;
  /** Photo of the place or the load. Falls back to the crate illustration. */
  photoSrc?: string | null;
  /** Place/time line after the orange pin, e.g. "4.6097, -74.0817 · Bogotá". */
  meta?: string;
  /** Chain seal printed in the footer. */
  seal?: string;
}

function Crates() {
  return (
    <svg
      className="k-proof__crates"
      width="180"
      height="120"
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
    >
      <rect x="28" y="48" width="70" height="52" rx="6" fill="#c4a574" />
      <rect x="38" y="58" width="50" height="8" rx="2" fill="#a88655" />
      <rect x="62" y="28" width="78" height="58" rx="6" fill="#d4b896" />
      <rect x="74" y="40" width="54" height="8" rx="2" fill="#b89568" />
      <rect x="88" y="14" width="64" height="48" rx="6" fill="#e0c6a0" />
      <rect x="98" y="24" width="44" height="7" rx="2" fill="#c4a574" />
    </svg>
  );
}

/**
 * Place card: a sand-coloured photo well over a white footer with pin, city
 * and seal — the snapshot that sits under the journey.
 */
export function ProofCard({ title, photoSrc, meta, seal }: ProofCardProps) {
  return (
    <article className="k-proof">
      <div className="k-proof__art">
        {photoSrc ? <img className="k-proof__photo" src={photoSrc} alt="" /> : <Crates />}
      </div>
      <div className="k-proof__foot">
        <h2 className="k-proof__title">{title}</h2>
        {meta && (
          <p className="k-proof__meta">
            <span className="k-proof__pin" aria-hidden="true" />
            {meta}
          </p>
        )}
        {seal && <span className="k-proof__seal">{seal}</span>}
      </div>
    </article>
  );
}
