"use client";

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("donante@demo.local");
  const [password, setPassword] = useState("demo123");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error === "credenciales_invalidas" ? "Email o clave incorrectos." : data.error);
      return;
    }
    window.location.href = data.role === "entity" ? "/solicitudes" : "/donar/nueva";
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <p className="eyebrow">Acceso</p>
      <h1>Entra para donar o pedir kits</h1>
      <p className="lede">Usa una cuenta de donante o de entidad.</p>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
      </label>
      <label>
        Clave
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </label>
      <div className="row">
        <button className="btn" type="submit">
          Continuar
        </button>
      </div>
      {msg && <p className="notice">{msg}</p>}
      <p className="meta">donante@demo.local · cruzroja@demo.local · demo123</p>
    </form>
  );
}
