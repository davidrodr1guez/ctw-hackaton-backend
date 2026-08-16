import { HttpError } from "@/server/errors";
import { newId, store } from "@/server/db/store";
import { registerCustodyOnChain } from "@/server/registry";
import type { CustodyKind, Lote, LoteLine, RegisteredUnit } from "@/domain/types";

/*
 * La cadena de custodia después del acopio.
 *
 * Tres momentos, cada uno sellado con una foto y anclado: sale, llega, se
 * entrega. Dos reglas mandan sobre todo lo demás:
 *
 * 1. Solo viaja lo que tiene prueba. Una unidad entra al lote únicamente si ya
 *    está registrada (foto confirmada por una persona y anclada). Lo declarado
 *    sin foto se queda y se ve en pantalla, para que el faltante tenga dueño.
 * 2. Sellar es irreversible. Después de la salida el contenido no se toca: al
 *    llegar solo se cuenta contra lo que salió, y si falta algo hay que decir
 *    por qué. Un cambio exige un lote nuevo.
 */

/** Cuántas unidades por tipo de producto hay listas para salir. */
export type ShipCandidate = {
  productType: string;
  units: number;
  donors: number;
};

/** Lo declarado que aún no tiene foto: no viaja, pero se muestra. */
export type PendingCandidate = {
  productType: string;
  units: number;
  donors: number;
};

function groupUnits(units: RegisteredUnit[]): ShipCandidate[] {
  const by = new Map<string, { units: number; donors: Set<string> }>();
  for (const u of units) {
    const row = by.get(u.productType) ?? { units: 0, donors: new Set<string>() };
    row.units += 1;
    row.donors.add(u.donorId);
    by.set(u.productType, row);
  }
  return [...by.entries()]
    .map(([productType, r]) => ({ productType, units: r.units, donors: r.donors.size }))
    .sort((a, b) => b.units - a.units);
}

/** Lo que hay hoy en el acopio: con prueba (viaja) y sin prueba (se queda). */
export function shippableInventory(): { ready: ShipCandidate[]; pending: PendingCandidate[] } {
  const ready = groupUnits(store.unitsReadyToShip());

  const byPending = new Map<string, { units: number; donors: Set<string> }>();
  for (const d of store.donations.values()) {
    if (d.status !== "open") continue;
    const missing = d.declaredQty - d.registeredQty;
    if (missing <= 0) continue;
    const row = byPending.get(d.productType) ?? { units: 0, donors: new Set<string>() };
    row.units += missing;
    row.donors.add(d.donorId);
    byPending.set(d.productType, row);
  }
  const pending = [...byPending.entries()]
    .map(([productType, r]) => ({ productType, units: r.units, donors: r.donors.size }))
    .sort((a, b) => b.units - a.units);

  return { ready, pending };
}

function nextLoteCode(): string {
  // L-0442, L-0443… el número es el consecutivo del acopio, no un id interno.
  const n = 442 + store.lotes.size;
  return `L-${String(n).padStart(4, "0")}`;
}

/**
 * Abre un lote y le mete las unidades con prueba que aún no han salido.
 * Si no hay ninguna, no hay lote que abrir.
 */
export function openLote(actorId: string): Lote {
  const units = store.unitsReadyToShip();
  if (units.length === 0) throw new HttpError(409, "sin_unidades_con_prueba");

  const lote: Lote = {
    id: newId(),
    code: nextLoteCode(),
    createdBy: actorId,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  store.lotes.set(lote.id, lote);

  for (const c of groupUnits(units)) {
    const line: LoteLine = {
      id: newId(),
      loteId: lote.id,
      productType: c.productType,
      sentQty: c.units,
    };
    store.loteLines.set(line.id, line);
  }
  for (const u of units) u.loteId = lote.id;

  return lote;
}

function requireLote(loteId: string): Lote {
  const lote = store.lotes.get(loteId);
  if (!lote) throw new HttpError(404, "lote_no_encontrado");
  return lote;
}

async function anchor(input: {
  lote: Lote;
  kind: CustodyKind;
  evidenceHash: string;
  actorId: string;
}): Promise<string> {
  const eventId = newId();
  const anchored = await registerCustodyOnChain({
    eventId,
    loteId: input.lote.id,
    kind: input.kind,
    evidenceHash: input.evidenceHash,
    actorId: input.actorId,
  });
  store.custody.set(eventId, {
    id: eventId,
    loteId: input.lote.id,
    kind: input.kind,
    evidenceHash: input.evidenceHash,
    actorHash: "",
    txHash: anchored.txHash,
    registeredAt: anchored.registeredAt,
  });
  return anchored.txHash;
}

/** Momento 1 — sale del acopio. A partir de aquí el contenido no se toca. */
export async function sealLote(input: {
  loteId: string;
  actorId: string;
  destination: string;
  vehiclePlate: string;
  carrier: string;
  evidenceId: string;
  evidenceHash: string;
}): Promise<Lote> {
  const lote = requireLote(input.loteId);
  if (lote.status !== "open") throw new HttpError(409, "lote_ya_sellado");
  if (!input.destination.trim()) throw new HttpError(400, "destino_requerido");
  if (!input.vehiclePlate.trim()) throw new HttpError(400, "placa_requerida");
  if (!input.carrier.trim()) throw new HttpError(400, "responsable_requerido");
  if (store.unitsIn(lote.id).length === 0) throw new HttpError(409, "lote_vacio");

  lote.destination = input.destination.trim();
  lote.vehiclePlate = input.vehiclePlate.trim();
  lote.carrier = input.carrier.trim();
  lote.departureEvidenceId = input.evidenceId;
  lote.sealedAt = new Date().toISOString();
  lote.status = "sealed";

  await anchor({ lote, kind: "departure", evidenceHash: input.evidenceHash, actorId: input.actorId });
  return lote;
}

/**
 * Momento 2 — llega al destino y se cuenta contra lo que salió.
 * No puede llegar más de lo que salió, y un faltante sin explicación no pasa:
 * esa nota es lo que el donante va a leer junto a la foto.
 */
export async function arriveLote(input: {
  loteId: string;
  actorId: string;
  counts: { productType: string; arrivedQty: number }[];
  note: string;
  evidenceId: string;
  evidenceHash: string;
}): Promise<Lote> {
  const lote = requireLote(input.loteId);
  if (lote.status !== "sealed") throw new HttpError(409, "lote_no_sellado");

  const lines = store.linesFor(lote.id);
  for (const line of lines) {
    const counted = input.counts.find((c) => c.productType === line.productType);
    if (!counted) throw new HttpError(400, "conteo_incompleto");
    if (!Number.isInteger(counted.arrivedQty) || counted.arrivedQty < 0) {
      throw new HttpError(400, "conteo_invalido");
    }
    if (counted.arrivedQty > line.sentQty) throw new HttpError(400, "conteo_mayor_que_salida");
  }

  const missing = lines.reduce((acc, line) => {
    const counted = input.counts.find((c) => c.productType === line.productType);
    return acc + (line.sentQty - (counted?.arrivedQty ?? 0));
  }, 0);
  if (missing > 0 && !input.note.trim()) throw new HttpError(400, "nota_requerida");

  for (const line of lines) {
    line.arrivedQty = input.counts.find((c) => c.productType === line.productType)?.arrivedQty ?? 0;
  }
  lote.arrivalEvidenceId = input.evidenceId;
  lote.arrivalNote = input.note.trim() || undefined;
  lote.arrivedAt = new Date().toISOString();
  lote.status = "arrived";

  await anchor({ lote, kind: "arrival", evidenceHash: input.evidenceHash, actorId: input.actorId });
  return lote;
}

/** Momento 3 — alguien recibe. Aquí se cierra el trazo. */
export async function deliverLote(input: {
  loteId: string;
  actorId: string;
  deliveryPoint: string;
  families: number;
  confirmation: string;
  evidenceId: string;
  evidenceHash: string;
}): Promise<Lote> {
  const lote = requireLote(input.loteId);
  if (lote.status !== "arrived") throw new HttpError(409, "lote_no_ha_llegado");
  if (!input.deliveryPoint.trim()) throw new HttpError(400, "punto_requerido");
  if (!Number.isInteger(input.families) || input.families < 1) {
    throw new HttpError(400, "familias_min_1");
  }
  if (!input.confirmation.trim()) throw new HttpError(400, "confirmacion_requerida");

  lote.deliveryPoint = input.deliveryPoint.trim();
  lote.families = input.families;
  lote.confirmation = input.confirmation.trim();
  lote.deliveryEvidenceId = input.evidenceId;
  lote.deliveredAt = new Date().toISOString();
  lote.status = "delivered";

  await anchor({ lote, kind: "delivery", evidenceHash: input.evidenceHash, actorId: input.actorId });
  return lote;
}

export function loteDto(lote: Lote) {
  const lines = store.linesFor(lote.id);
  const custody = store.custodyFor(lote.id);
  const seal = (kind: CustodyKind) => custody.find((c) => c.kind === kind)?.txHash ?? null;

  return {
    id: lote.id,
    code: lote.code,
    status: lote.status,
    createdAt: lote.createdAt,

    destination: lote.destination ?? null,
    vehiclePlate: lote.vehiclePlate ?? null,
    carrier: lote.carrier ?? null,
    sealedAt: lote.sealedAt ?? null,
    departureSeal: seal("departure"),
    departurePhotoUrl: lote.departureEvidenceId ? `/api/lotes/${lote.id}/evidencia/departure` : null,

    arrivedAt: lote.arrivedAt ?? null,
    arrivalNote: lote.arrivalNote ?? null,
    arrivalSeal: seal("arrival"),
    arrivalPhotoUrl: lote.arrivalEvidenceId ? `/api/lotes/${lote.id}/evidencia/arrival` : null,

    deliveryPoint: lote.deliveryPoint ?? null,
    families: lote.families ?? null,
    confirmation: lote.confirmation ?? null,
    deliveredAt: lote.deliveredAt ?? null,
    deliverySeal: seal("delivery"),
    deliveryPhotoUrl: lote.deliveryEvidenceId ? `/api/lotes/${lote.id}/evidencia/delivery` : null,

    totalUnits: lines.reduce((a, l) => a + l.sentQty, 0),
    missingUnits: lines.reduce((a, l) => a + (l.sentQty - (l.arrivedQty ?? l.sentQty)), 0),
    lines: lines
      .map((l) => ({
        productType: l.productType,
        sentQty: l.sentQty,
        arrivedQty: l.arrivedQty ?? null,
        donors: new Set(
          store.unitsIn(lote.id).filter((u) => u.productType === l.productType).map((u) => u.donorId),
        ).size,
      }))
      .sort((a, b) => b.sentQty - a.sentQty),
  };
}
