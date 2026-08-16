import React from "react";

export type EvidenceState = "empty" | "captured" | "analyzing";

export interface EvidenceFrameProps {
  /** empty = viewfinder, captured = photo taken, analyzing = the model is reading it. */
  state?: EvidenceState;
  /** The photo. Greyscale art only — this system carries no colour. */
  photoSrc?: string;
  /** Micro line under the frame, e.g. "11 mar · 10:24 · Éxito Poblado". */
  caption?: string;
  /** Guidance printed inside the empty viewfinder. */
  hint?: string;
  /** Status printed over the photo while it is being read. */
  statusLabel?: string;
  onCapture?: () => void;
}

/**
 * Photo evidence, framed by the system's registration crosses. The same frame
 * serves reception, loading, arrival and delivery.
 */
export function EvidenceFrame({
  state = "empty",
  photoSrc,
  caption,
  hint,
  statusLabel = "Leyendo la foto",
  onCapture,
}: EvidenceFrameProps) {
  return (
    <div className="k-evidence">
      <div className={`k-evidence__frame k-evidence__frame--${state}`}>
        <span className="k-evidence__mark k-evidence__mark--tl" aria-hidden="true">
          +
        </span>
        <span className="k-evidence__mark k-evidence__mark--tr" aria-hidden="true">
          +
        </span>
        <span className="k-evidence__mark k-evidence__mark--bl" aria-hidden="true">
          +
        </span>
        <span className="k-evidence__mark k-evidence__mark--br" aria-hidden="true">
          +
        </span>
        {state === "empty" ? (
          <>
            {hint && <span className="k-evidence__hint">{hint}</span>}
            <button
              type="button"
              className="k-evidence__shutter"
              aria-label="Tomar foto"
              onClick={onCapture}
            />
          </>
        ) : (
          <>
            {photoSrc ? (
              <img className="k-evidence__photo" src={photoSrc} alt="" />
            ) : (
              <span className="k-evidence__placeholder" aria-hidden="true" />
            )}
            {state === "analyzing" && (
              <span className="k-evidence__status">{statusLabel}</span>
            )}
          </>
        )}
      </div>
      {caption && <span className="k-evidence__caption">{caption}</span>}
    </div>
  );
}
