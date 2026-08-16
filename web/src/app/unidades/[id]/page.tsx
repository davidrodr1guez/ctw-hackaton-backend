"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type RecordShape = {
  fact?: {
    unitId: string;
    productType: string;
    kit: string;
    registeredAt?: string;
    donationId: string;
  };
  evidence?: { sha256: string };
  inference?: { proposedType: string | null; outcome: string; modelVersion: string; isFact: boolean };
};

export default function UnidadPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<RecordShape | null>(null);
  const [ver, setVer] = useState<{ onChain: boolean; hashMatches: boolean; publicRecordHasPhoto: boolean } | null>(
    null,
  );

  useEffect(() => {
    fetch(`/api/unidades/${params.id}`)
      .then((r) => r.json())
      .then(setData);
  }, [params.id]);

  async function verificar() {
    const res = await fetch(`/api/unidades/${params.id}/verificar`, { method: "POST" });
    setVer(await res.json());
  }

  const fact = data?.fact;
  const inf = data?.inference;

  return (
    <div className="stack">
      <p className="eyebrow">Ficha</p>
      <h1>{fact ? fact.productType : "Unidad"}</h1>
      <p className="lede">Hecho, evidencia e inferencia van por separado. Solo el hecho está anclado.</p>

      {fact && (
        <section className="item">
          <span className="badge fact">Hecho</span>
          <h2 style={{ marginTop: "0.7rem" }}>
            {fact.productType} · {fact.kit}
          </h2>
          <p className="meta">{fact.registeredAt ? new Date(fact.registeredAt).toLocaleString("es") : "pendiente"}</p>
        </section>
      )}

      {inf && (
        <section className="item">
          <span className="badge infer">Inferencia</span>
          <h2 style={{ marginTop: "0.7rem" }}>{inf.proposedType ?? "—"}</h2>
          <p className="meta">
            {inf.outcome} · {inf.modelVersion} · no es un hecho
          </p>
        </section>
      )}

      {data?.evidence?.sha256 && (
        <p className="hash" title="Huella de la foto">
          {data.evidence.sha256}
        </p>
      )}

      <div className="row">
        <button className="btn" type="button" onClick={verificar}>
          Verificar ancla
        </button>
        {fact && (
          <a className="btn ghost" href={`/donar/${fact.donationId}/reconocer`}>
            Otra unidad
          </a>
        )}
      </div>
      {ver && (
        <p className={ver.onChain && ver.hashMatches ? "notice ok" : "notice"}>
          {ver.onChain && ver.hashMatches
            ? "El ancla existe y la huella coincide. La foto no está en el registro público."
            : "No se pudo verificar el ancla."}
        </p>
      )}
    </div>
  );
}
