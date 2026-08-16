"use client";

import { useEffect, useRef, useState } from "react";
import { EvidenceFrame } from "@/ds";

/**
 * El `EvidenceFrame` del DS conectado a un input de archivo real: el obturador
 * abre la cámara, y una vez tomada se ve la foto. Los tres momentos de custodia
 * (salida, llegada, entrega) usan este mismo marco, igual que en el diseño.
 */
export function PhotoFrame({
  file,
  onPick,
  hint,
  caption,
  busy,
}: {
  file: File | null;
  onPick: (file: File) => void;
  hint: string;
  caption?: string;
  busy?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!file) return setUrl("");
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return (
    <>
      <EvidenceFrame
        state={busy ? "analyzing" : file ? "captured" : "empty"}
        photoSrc={url || undefined}
        hint={hint}
        caption={caption}
        statusLabel="Sellando"
        onCapture={() => input.current?.click()}
      />
      <input
        ref={input}
        className="app-file-input"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = "";
          if (picked) onPick(picked);
        }}
      />
    </>
  );
}

/** La foto ya sellada de un momento anterior, servida por la API. */
export function StoredPhoto({ src, caption }: { src: string; caption: string }) {
  return <EvidenceFrame state="captured" photoSrc={src} caption={caption} />;
}
