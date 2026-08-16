"use client";

import { useEffect, useState } from "react";
import { Fill } from "@/components/Fill";

type Item = { productType: string; remaining: number; ceiling: number };
type Request = { id: string; kit: string; kitCount: number; items: Item[] };

export default function NuevaDonacionPage() {
  const [rows, setRows] = useState<Request[]>([]);
  const [requestId, setRequestId] = useState("");
  const [productType, setProductType] = useState("lentejas");
  const [quantity, setQuantity] = useState(2);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/solicitudes")
      .then((r) => r.json())
      .then((list: Request[]) => {
        setRows(Array.isArray(list) ? list : []);
        if (list[0]) {
          setRequestId(list[0].id);
          if (list[0].items[0]) setProductType(list[0].items[0].productType);
        }
      });
  }, []);

  const current = rows.find((r) => r.id === requestId);
  const item = current?.items.find((i) => i.productType === productType) ?? current?.items[0];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/donaciones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, productType, quantity }),
    });
    const data = await res.json();
    if (res.ok) {
      window.location.href = `/donar/${data.id}/reconocer`;
      return;
    }
    setMsg(data.error === "techo_agotado" ? "Ese cupo ya está lleno." : data.error);
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <p className="eyebrow">Paso 1 de 3</p>
      <h1>Declara qué donas</h1>
      <p className="lede">Primero la cantidad. Después, una foto por cada unidad.</p>
      {item && (
        <div className="item">
          <p className="meta">
            Quedan {item.remaining} de {item.ceiling} · {productType}
          </p>
          <Fill value={item.ceiling - item.remaining} max={item.ceiling} />
        </div>
      )}
      <label>
        Solicitud
        <select
          value={requestId}
          onChange={(e) => setRequestId(e.target.value)}
        >
          {rows.map((r) => (
            <option key={r.id} value={r.id}>
              {r.kit} · {r.kitCount} kits
            </option>
          ))}
        </select>
      </label>
      <label>
        Producto
        <input value={productType} onChange={(e) => setProductType(e.target.value)} />
      </label>
      <label>
        Unidades
        <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
      </label>
      <div className="row">
        <button className="btn" type="submit">
          Reservar cupo
        </button>
      </div>
      {msg && <p className="notice">{msg}</p>}
    </form>
  );
}
