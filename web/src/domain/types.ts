import type { DonationKit } from "@/domain/kits";
import type { GeoPoint } from "@/domain/geo";

export type { GeoPoint };

export type Role = "donor" | "entity" | "volunteer";
export type Kit = DonationKit | "invalido";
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
  kit: DonationKit;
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
  kit: DonationKit;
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
  hintProductType?: string;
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
  /** Dónde se tomó, cuando el dispositivo lo entregó. */
  geo?: GeoPoint;
  /** Huella de foto y lugar atados: es esto, no `sha256`, lo que se ancla. */
  seal: string;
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
  kit: DonationKit;
  evidenceId: string;
  inferenceId: string;
  humanAction: "confirm" | "correct_same_type";
  status: UnitStatus;
  chainTx?: string;
  registeredAt?: string;
  /** Lote en el que salió del acopio. Sin lote, la unidad aún no viaja. */
  loteId?: string;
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

export type LoteStatus = "open" | "sealed" | "arrived" | "delivered";
export type CustodyKind = "departure" | "arrival" | "delivery";

export type Lote = {
  id: string;
  code: string;
  createdBy: string;
  status: LoteStatus;
  createdAt: string;
  destination?: string;
  vehiclePlate?: string;
  carrier?: string;
  departureEvidenceId?: string;
  sealedAt?: string;
  arrivalEvidenceId?: string;
  arrivalNote?: string;
  arrivedAt?: string;
  deliveryPoint?: string;
  families?: number;
  confirmation?: string;
  deliveryEvidenceId?: string;
  deliveredAt?: string;
};

export type LoteLine = {
  id: string;
  loteId: string;
  productType: string;
  sentQty: number;
  arrivedQty?: number;
};

export type CustodyAnchor = {
  id: string;
  loteId: string;
  kind: CustodyKind;
  evidenceHash: string;
  actorHash: string;
  txHash: string;
  registeredAt: string;
};
