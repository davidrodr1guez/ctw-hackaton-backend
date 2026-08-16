"use client";

import { useEffect, useState } from "react";

type Me = { id: string; email: string; role: "donor" | "entity" };

export function Nav() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  return (
    <header className="top">
      <a className="brand" href="/">
        ctw
      </a>
      <nav className="nav">
        {me?.role === "entity" && <a href="/solicitudes">Solicitudes</a>}
        {me?.role === "donor" && <a href="/donar/nueva">Donar</a>}
        <a href="/login">{me ? me.email.split("@")[0] : "Entrar"}</a>
      </nav>
    </header>
  );
}
