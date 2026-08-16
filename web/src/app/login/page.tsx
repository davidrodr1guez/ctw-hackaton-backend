"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Block, FieldRow, TickerStrip, Wordmark } from "@/ds";
import { api, errorMessage } from "@/ui/api";
import { Notice, Phone } from "@/ui/shell";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("donante@demo.local");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const me = await api.login(email, password);
      router.push(me.role === "entity" ? "/solicitudes" : "/");
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <Phone tabs={false}>
      <Wordmark name="trazo" descriptor="Trazabilidad de donaciones" />

      <Block title="Entrar" footnote="Donante ve lo que falta; entidad publica; voluntario sella la custodia.">
        <FieldRow label="Email" value={email} onChange={setEmail} placeholder="tu@correo.com" />
        <FieldRow label="Clave" value={password} onChange={setPassword} />
      </Block>

      {error && <Notice>{error}</Notice>}

      <ActionButton label={busy ? "Entrando…" : "Continuar"} disabled={busy} onClick={submit} />

      <TickerStrip>donante@demo.local · cruzroja@demo.local · voluntario@demo.local · demo123</TickerStrip>
    </Phone>
  );
}
