"use client";

import { useState } from "react";

export default function NuevaSolicitudPage() {
  const [kit, setKit] = useState<"alimentacion" | "aseo">("alimentacion");
  const [kitCount, setKitCount] = useState(10);
  const [productType, setProductType] = useState("lentejas");
  const [maxPerKit, setMaxPerKit] = useState(10);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setOk("");
    const res = await fetch("/api/solicitudes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kit,
        kitCount,
        items: [{ productType, maxPerKit }],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error === "forbidden" ? "Entra con una cuenta de entidad." : data.error);
      return;
    }
    setOk(`Techo de ${productType}: ${data.items[0].ceiling} unidades.`);
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <p className="eyebrow">Nueva solicitud</p>
      <h1>Cuántos kits y de qué</h1>
      <p className="lede">Eso fija el techo. Nadie podrá donar por encima.</p>
      <label>
        Tipo de kit
        <select
          value={kit}
          onChange={(e) => {
            const next = e.target.value as "alimentacion" | "aseo";
            setKit(next);
            setProductType(next === "alimentacion" ? "lentejas" : "jabon");
          }}
        >
          <option value="alimentacion">Alimentación</option>
          <option value="aseo">Aseo</option>
        </select>
      </label>
      <label>
        Número de kits
        <input type="number" min={1} value={kitCount} onChange={(e) => setKitCount(Number(e.target.value))} />
      </label>
      <label>
        Producto
        <input type="text" value={productType} onChange={(e) => setProductType(e.target.value)} />
      </label>
      <label>
        Máximo por kit
        <input type="number" min={1} value={maxPerKit} onChange={(e) => setMaxPerKit(Number(e.target.value))} />
      </label>
      <div className="row">
        <button className="btn" type="submit">
          Publicar
        </button>
        <a className="btn ghost" href="/solicitudes">
          Volver
        </a>
      </div>
      {msg && <p className="notice">{msg}</p>}
      {ok && <p className="notice ok">{ok}</p>}
    </form>
  );
}
