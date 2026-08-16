"use client";

/**
 * Cliente del BFF. Un solo lugar que conoce las rutas de `src/app/api`,
 * para que las pantallas hablen del dominio y no de fetch.
 */

export type Role = "donor" | "entity";
export type Kit = "alimentacion" | "aseo" | "invalido";

export type Me = { id: string; email: string; role: Role };

export type ProductType = { code: string; label: string; kit: Exclude<Kit, "invalido"> };

export type RequestItem = {
  productType: string;
  maxPerKit: number;
  ceiling: number;
  reservedUnits: number;
  registeredUnits: number;
  remaining: number;
};

export type KitRequest = {
  id: string;
  kit: Exclude<Kit, "invalido">;
  kitCount: number;
  status: "open" | "closed";
  /** Quién publicó la necesidad y cuándo — nunca es una cifra anónima. */
  entity: string;
  createdAt: string;
  items: RequestItem[];
};

export type Donation = {
  id: string;
  requestId: string;
  productType: string;
  declaredQty: number;
  registeredQty: number;
  remainingQty: number;
  status: "open" | "complete" | "cancelled";
};

export type InferenceOutcome = "suggestion" | "low_confidence" | "invalid" | "unusable";

export type Inference = {
  id: string;
  evidenceId: string;
  proposedType: string | null;
  proposedKit: Kit;
  confidence: number;
  threshold: number;
  modelId: string;
  modelVersion: string;
  outcome: InferenceOutcome;
  /** El backend lo manda siempre en false: la lectura del modelo no es un hecho. */
  isFact: false;
};

export type Unit = {
  id: string;
  status: "pending_anchor" | "registered" | "rejected";
  productType: string;
  kit: Exclude<Kit, "invalido">;
  txHash: string | null;
};

export type UnitDetail = {
  fact: {
    unitId: string;
    productType: string;
    kit: string;
    donationId: string;
    requestId: string;
    actorId: string;
    registeredAt?: string;
    eventType: string;
  };
  evidence: { sha256?: string; previewUrl: string };
  inference: Inference | null;
  anchor: { txHash?: string; verified: boolean };
};

/** El backend responde `{ error, code }` con status !== 2xx. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, credentials: "same-origin" });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, (body?.error as string) ?? `http_${res.status}`);
  }
  return body as T;
}

function postJson<T>(path: string, payload: unknown): Promise<T> {
  return call<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export const api = {
  me: () => call<Me>("/api/auth/me"),
  login: (email: string, password: string) => postJson<Me>("/api/auth/login", { email, password }),

  catalogo: () => call<ProductType[]>("/api/catalogo/tipos"),

  solicitudes: () => call<KitRequest[]>("/api/solicitudes"),
  solicitud: (id: string) => call<KitRequest>(`/api/solicitudes/${id}`),
  crearSolicitud: (input: {
    kit: Exclude<Kit, "invalido">;
    kitCount: number;
    items: { productType: string; maxPerKit: number }[];
  }) => postJson<KitRequest>("/api/solicitudes", input),

  donaciones: () => call<Donation[]>("/api/donaciones"),
  donacion: (id: string) => call<Donation>(`/api/donaciones/${id}`),
  declararDonacion: (input: { requestId: string; productType: string; quantity: number }) =>
    postJson<Donation>("/api/donaciones", input),
  cancelarDonacion: (id: string) => postJson<Donation>(`/api/donaciones/${id}/cancel`, {}),

  /** Sube la foto de una unidad y devuelve la lectura del modelo (sugerencia, no hecho). */
  reconocer: (donationId: string, photo: File) => {
    const form = new FormData();
    form.append("photo", photo);
    return call<Inference>(`/api/donaciones/${donationId}/reconocer`, {
      method: "POST",
      body: form,
    });
  },

  /** Confirma (o corrige) la lectura: aquí nace el hecho y se ancla on-chain. */
  registrarUnidad: (
    donationId: string,
    inferenceId: string,
    action: "confirm" | "correct_same_type" | "discard",
  ) => postJson<Unit | { discarded: true }>(`/api/donaciones/${donationId}/unidades`, { inferenceId, action }),

  unidad: (id: string) => call<UnitDetail>(`/api/unidades/${id}`),
  verificarUnidad: (id: string) => postJson<{ ok?: boolean; [k: string]: unknown }>(`/api/unidades/${id}/verificar`, {}),
};

/** Mensajes en español para los códigos de error que devuelve el backend. */
const MESSAGES: Record<string, string> = {
  credenciales_invalidas: "Email o clave incorrectos.",
  no_autenticado: "Tu sesión venció. Entra de nuevo.",
  forbidden: "Esta acción es de otro rol.",
  techo_agotado: "Ya no queda cupo para ese tipo en esta solicitud.",
  tipo_no_coincide_kit: "Ese producto no pertenece al kit de la solicitud.",
  tipo_no_en_solicitud: "La solicitud no pide ese producto.",
  quantity_min_1: "Declara al menos una unidad.",
  donacion_sin_cupo: "Ya registraste todas las unidades que declaraste.",
  cupo_agotado: "Ya registraste todas las unidades que declaraste.",
  foto_requerida: "Falta la foto.",
  imagen_no_conforme: "Esa imagen no sirve: revisa formato y tamaño.",
  tipo_distinto: "La foto no coincide con el producto que declaraste.",
  inferencia_no_registrable: "La foto no permite reconocer el producto. Toma otra.",
  huella_duplicada: "Esa misma foto ya se usó para otra unidad.",
  ancla_fallida: "No se pudo anclar en la cadena. Intenta de nuevo.",
};

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return MESSAGES[e.code] ?? e.code;
  return e instanceof Error ? e.message : "Algo falló.";
}
