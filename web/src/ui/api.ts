"use client";

/**
 * Cliente del BFF. Un solo lugar que conoce las rutas de `src/app/api`,
 * para que las pantallas hablen del dominio y no de fetch.
 */

export type Role = "donor" | "entity" | "volunteer";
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

export type LoteStatus = "open" | "sealed" | "arrived" | "delivered";

export type LoteLine = {
  productType: string;
  sentQty: number;
  arrivedQty: number | null;
  donors: number;
};

export type Lote = {
  id: string;
  code: string;
  status: LoteStatus;
  createdAt: string;

  destination: string | null;
  vehiclePlate: string | null;
  carrier: string | null;
  sealedAt: string | null;
  departureSeal: string | null;
  departurePhotoUrl: string | null;

  arrivedAt: string | null;
  arrivalNote: string | null;
  arrivalSeal: string | null;
  arrivalPhotoUrl: string | null;

  deliveryPoint: string | null;
  families: number | null;
  confirmation: string | null;
  deliveredAt: string | null;
  deliverySeal: string | null;
  deliveryPhotoUrl: string | null;

  totalUnits: number;
  missingUnits: number;
  lines: LoteLine[];
};

/** Lo que hay hoy en el acopio: con prueba viaja, sin prueba se queda. */
export type Inventory = {
  ready: { productType: string; units: number; donors: number }[];
  pending: { productType: string; units: number; donors: number }[];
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

  lotes: () => call<{ lotes: Lote[]; inventory: Inventory }>("/api/lotes"),
  lote: (id: string) => call<Lote>(`/api/lotes/${id}`),
  abrirLote: () => postJson<Lote>("/api/lotes", {}),

  sellarLote: (id: string, input: { destination: string; vehiclePlate: string; carrier: string; photo: File }) => {
    const form = new FormData();
    form.append("photo", input.photo);
    form.append("destination", input.destination);
    form.append("vehiclePlate", input.vehiclePlate);
    form.append("carrier", input.carrier);
    return call<Lote>(`/api/lotes/${id}/sellar`, { method: "POST", body: form });
  },

  registrarLlegada: (
    id: string,
    input: { counts: { productType: string; arrivedQty: number }[]; note: string; photo: File },
  ) => {
    const form = new FormData();
    form.append("photo", input.photo);
    form.append("counts", JSON.stringify(input.counts));
    form.append("note", input.note);
    return call<Lote>(`/api/lotes/${id}/llegada`, { method: "POST", body: form });
  },

  registrarEntrega: (
    id: string,
    input: { deliveryPoint: string; families: number; confirmation: string; photo: File },
  ) => {
    const form = new FormData();
    form.append("photo", input.photo);
    form.append("deliveryPoint", input.deliveryPoint);
    form.append("families", String(input.families));
    form.append("confirmation", input.confirmation);
    return call<Lote>(`/api/lotes/${id}/entrega`, { method: "POST", body: form });
  },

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

  sin_unidades_con_prueba: "No hay unidades con foto confirmada esperando salir.",
  lote_vacio: "Este lote no tiene unidades.",
  lote_ya_sellado: "Este lote ya salió. Un cambio exige abrir uno nuevo.",
  lote_no_sellado: "Este lote todavía no ha salido del acopio.",
  lote_no_ha_llegado: "Registra primero la llegada al destino.",
  destino_requerido: "Falta el destino.",
  placa_requerida: "Falta la placa del vehículo.",
  responsable_requerido: "Falta el responsable del transporte.",
  conteo_incompleto: "Cuenta todos los productos del lote.",
  conteo_invalido: "El conteo debe ser un número entero.",
  conteo_mayor_que_salida: "No puede llegar más de lo que salió.",
  nota_requerida: "Falta algo frente a la salida: explica por qué.",
  punto_requerido: "Falta el punto de entrega.",
  familias_min_1: "Indica al menos una familia atendida.",
  confirmacion_requerida: "Falta cómo se confirmó la entrega.",
  momento_desconocido: "Ese momento de la cadena no existe.",
  lote_no_encontrado: "No encontramos ese lote.",
};

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return MESSAGES[e.code] ?? e.code;
  return e instanceof Error ? e.message : "Algo falló.";
}
