export type Role = "donor" | "entity";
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
