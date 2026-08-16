"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useParams } from "next/navigation";

function ConfirmForm() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const inferenceId = search.get("inferenceId") ?? "";
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function act(action: "confirm" | "discard") {
    setBusy(true);
    const res = await fetch(`/api/donaciones/${params.id}/unidades`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inferenceId, action }),
    });
    const data = await res.json();
    setBusy(false);
    if (res.ok && data.id) {
      window.location.href = `/unidades/${data.id}`;
      return;
    }
    if (action === "discard" && res.ok) {
      window.location.href = `/donar/${params.id}/reconocer`;
      return;
    }
    setMsg(data.error === "tipo_distinto" ? "El tipo no coincide con lo que declaraste." : data.error);
  }

  return (
    <div className="stack">
      <p className="eyebrow">Paso 3 de 3</p>
      <h1>¿Lo registramos?</h1>
      <p className="lede">Sin tu confirmación no se ancla nada. Descartar no gasta el cupo.</p>
      <div className="row">
        <button className="btn" type="button" disabled={busy} onClick={() => act("confirm")}>
          Confirmar unidad
        </button>
        <button className="btn ghost" type="button" disabled={busy} onClick={() => act("discard")}>
          Descartar
        </button>
      </div>
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

export default function ConfirmarPage() {
  return (
    <Suspense fallback={<p className="lede">Cargando…</p>}>
      <ConfirmForm />
    </Suspense>
  );
}
