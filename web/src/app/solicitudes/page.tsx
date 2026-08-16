"use client";

import { useEffect, useState } from "react";
import { Fill } from "@/components/Fill";

type Item = { productType: string; remaining: number; ceiling: number; reservedUnits: number };
type Request = { id: string; kit: string; kitCount: number; items: Item[] };

const kitLabel: Record<string, string> = {
  alimentacion: "Alimentación",
  aseo: "Aseo",
};

export default function SolicitudesPage() {
  const [rows, setRows] = useState<Request[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/solicitudes")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error ?? "No se pudieron cargar.");
        setRows(data);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div>
      <p className="eyebrow">Entidad</p>
      <h1>Solicitudes abiertas</h1>
      <p className="lede">El trazo se llena con cada unidad reservada o registrada.</p>
      <p>
        <a className="btn" href="/solicitudes/nueva">
          Publicar necesidad
        </a>
      </p>
      {error && <p className="notice">{error}</p>}
      <ul className="list" style={{ marginTop: "1.2rem" }}>
        {(rows ?? []).map((r) => (
          <li className="item" key={r.id}>
            <h2>
              {kitLabel[r.kit] ?? r.kit} · {r.kitCount} kits
            </h2>
            {r.items.map((i) => (
              <div key={i.productType}>
                <p className="meta">
                  {i.productType} · {i.ceiling - i.remaining} de {i.ceiling}
                </p>
                <Fill value={i.ceiling - i.remaining} max={i.ceiling} />
              </div>
            ))}
          </li>
        ))}
      </ul>
      {rows && rows.length === 0 && <p className="lede">Aún no hay solicitudes. Publica la primera.</p>}
    </div>
  );
}
