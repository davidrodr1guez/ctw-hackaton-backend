"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

type Inference = {
  id: string;
  proposedType: string | null;
  proposedKit: string;
  confidence: number;
  outcome: string;
  isFact: boolean;
};

const outcomeLabel: Record<string, string> = {
  suggestion: "Sugerencia",
  low_confidence: "Baja confianza",
  invalid: "No entra en un kit",
  unusable: "Sin lectura útil",
};

export default function ReconocerPage() {
  const params = useParams<{ id: string }>();
  const [result, setResult] = useState<Inference | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const file = new FormData(e.currentTarget).get("photo");
    const body = new FormData();
    if (file) body.set("photo", file);
    const res = await fetch(`/api/donaciones/${params.id}/reconocer`, { method: "POST", body });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(
        data.error === "imagen_no_conforme"
          ? "Usa JPEG, PNG o WebP de hasta 8 MB."
          : data.error === "donacion_sin_cupo"
            ? "Esta donación ya no tiene cupo."
            : data.error,
      );
      setResult(null);
      return;
    }
    setResult(data);
  }

  const canConfirm =
    result && result.outcome !== "invalid" && result.outcome !== "unusable";

  return (
    <div className="stack">
      <p className="eyebrow">Paso 2 de 3</p>
      <h1>Fotografía una unidad</h1>
      <p className="lede">Lo que ves aquí es una inferencia. Todavía no es un registro.</p>
      <form className="stack" onSubmit={onSubmit}>
        <div className="drop">
          <label>
            Foto del producto
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required />
          </label>
        </div>
        <div className="row">
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Leyendo…" : "Analizar"}
          </button>
        </div>
      </form>
      {error && <p className="notice">{error}</p>}
      {result && (
        <div className="item">
          <span className="badge infer">{outcomeLabel[result.outcome] ?? result.outcome}</span>
          <h2 style={{ marginTop: "0.7rem" }}>
            {result.proposedType ?? "Sin tipo"} · {result.proposedKit}
          </h2>
          <p className="meta">confianza {(result.confidence * 100).toFixed(0)}% · no es un hecho</p>
          {canConfirm ? (
            <p style={{ marginTop: "0.8rem" }}>
              <a className="btn" href={`/donar/${params.id}/confirmar?inferenceId=${result.id}`}>
                Revisar y confirmar
              </a>
            </p>
          ) : (
            <p className="lede" style={{ marginTop: "0.8rem" }}>
              Esta foto no se puede registrar en esta donación. Toma otra.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
