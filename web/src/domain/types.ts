export type Role = "donor" | "entity" | "volunteer";
export type Kit = "alimentacion" | "aseo" | "invalido";
export type SolicitudStatus = "open" | "closed";
export type DonationStatus = "open" | "complete" | "cancelled";
export type UnitStatus = "pending_anchor" | "registered" | "rejected";
export type InferenceOutcome =
  | "suggestion"
  | "low_confidence"
  | "invalid"
  | "unusable";

export type Actor = {
  id: string;
  email: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
};

export type ProductType = {
  code: string;
  label: string;
  kit: Exclude<Kit, "invalido">;
  clipPrompts: string[];
  active: boolean;
};

export type RecognitionModel = {
  id: string;
  version: string;
  threshold: number;
  deployedAt: string;
};

export type KitRequest = {
  id: string;
  entityId: string;
  kit: Exclude<Kit, "invalido">;
  kitCount: number;
  status: SolicitudStatus;
  createdAt: string;
};

export type RequestItem = {
  id: string;
  requestId: string;
  productType: string;
  maxPerKit: number;
  reservedUnits: number;
  registeredUnits: number;
};

export type Donation = {
  id: string;
  requestId: string;
  donorId: string;
  productType: string;
  declaredQty: number;
  reservedQty: number;
  registeredQty: number;
  status: DonationStatus;
  createdAt: string;
  cancelledAt?: string;
};

export type Evidence = {
  id: string;
  sha256: string;
  cipherPath: string;
  mime: string;
  byteSize: number;
  createdAt: string;
};

export type Inference = {
  id: string;
  donationId: string;
  evidenceId: string;
  modelId: string;
  modelVersion: string;
  threshold: number;
  proposedType: string | null;
  proposedKit: Kit;
  confidence: number;
  outcome: InferenceOutcome;
  createdAt: string;
};

export type RegisteredUnit = {
  id: string;
  donationId: string;
  requestId: string;
  donorId: string;
  productType: string;
  kit: Exclude<Kit, "invalido">;
  evidenceId: string;
  inferenceId: string;
  humanAction: "confirm" | "correct_same_type";
  status: UnitStatus;
  chainTx?: string;
  registeredAt?: string;
  /** Lote en el que salió del acopio. Sin lote, la unidad aún no viaja. */
  loteId?: string;
};

/*
 * La cadena de custodia después del acopio: un lote sale, llega y se entrega.
 * Cada momento se sella con una foto y se ancla; los tres cierran el trazo que
 * el donante ve en su unidad.
 */
export type LoteStatus = "open" | "sealed" | "arrived" | "delivered";

export type CustodyKind = "departure" | "arrival" | "delivery";

export type Lote = {
  id: string;
  /** Código legible, el que va en la puerta del camión: "L-0442". */
  code: string;
  createdBy: string;
  status: LoteStatus;
  createdAt: string;

  /** Salida — se fija al sellar y ya no cambia. */
  destination?: string;
  vehiclePlate?: string;
  carrier?: string;
  departureEvidenceId?: string;
  sealedAt?: string;

  /** Llegada — el conteo vive en las líneas; aquí queda el porqué del faltante. */
  arrivalEvidenceId?: string;
  arrivalNote?: string;
  arrivedAt?: string;

  /** Entrega — quién recibió y con qué prueba. Sin nombres propios. */
  deliveryPoint?: string;
  families?: number;
  confirmation?: string;
  deliveryEvidenceId?: string;
  deliveredAt?: string;
};

/** Una línea por tipo de producto: cuánto salió y cuánto se contó al llegar. */
export type LoteLine = {
  id: string;
  loteId: string;
  productType: string;
  sentQty: number;
  arrivedQty?: number;
};

export type AnchorEvent = {
  unitId: string;
  eventType: "unit_registered";
  evidenceHash: string;
  actorHash: string;
  registeredAt: string;
  txHash: string;
  logIndex: number;
};

/** El ancla de un momento de custodia (salida, llegada, entrega) de un lote. */
export type CustodyAnchor = {
  id: string;
  loteId: string;
  kind: CustodyKind;
  evidenceHash: string;
  actorHash: string;
  txHash: string;
  registeredAt: string;
};

export type AnchorEvent = {
  unitId: string;
  eventType: "unit_registered";
  evidenceHash: string;
  actorHash: string;
  registeredAt: string;
  txHash: string;
  logIndex: number;
};
