import { beforeEach, describe, expect, it } from "vitest";
import { arriveLote, deliverLote, openLote, sealLote, shippableInventory } from "@/domain/lote";
import { IDS, store } from "@/server/db/store";
import { reset, seedRegisteredUnits } from "../helpers";

beforeEach(() => reset());

const SEAL = {
  actorId: IDS.volunteer,
  destination: "Quibdó, Chocó",
  vehiclePlate: "WGX-482",
  carrier: "Andrés P.",
  evidenceId: "ev-salida",
  evidenceHash: "a".repeat(64),
};

async function sealedLote(units = 3) {
  seedRegisteredUnits(units);
  const lote = openLote(IDS.volunteer);
  await sealLote({ loteId: lote.id, ...SEAL });
  return lote;
}

describe("qué puede viajar", () => {
  it("solo salen unidades con prueba; lo declarado sin foto se queda", () => {
    seedRegisteredUnits(3);
    const { ready, pending } = shippableInventory();
    expect(ready).toEqual([{ productType: "lentejas", units: 3, donors: 1 }]);
    // La donación sembrada declara 2 y no ha registrado ninguna.
    expect(pending).toEqual([{ productType: "lentejas", units: 2, donors: 1 }]);
  });

  it("sin unidades con prueba no hay lote que abrir", () => {
    expect(() => openLote(IDS.volunteer)).toThrow(/sin_unidades_con_prueba/);
  });

  it("una unidad ya despachada no vuelve a entrar en otro lote", () => {
    seedRegisteredUnits(2);
    openLote(IDS.volunteer);
    expect(shippableInventory().ready).toEqual([]);
    expect(() => openLote(IDS.volunteer)).toThrow(/sin_unidades_con_prueba/);
  });
});

describe("sellar la salida", () => {
  it("fija transporte, ancla y cierra el lote", async () => {
    const lote = await sealedLote();
    expect(lote.status).toBe("sealed");
    expect(lote.vehiclePlate).toBe("WGX-482");
    expect(store.custodyFor(lote.id).map((c) => c.kind)).toEqual(["departure"]);
  });

  it("no se sella dos veces: un cambio exige lote nuevo", async () => {
    const lote = await sealedLote();
    await expect(sealLote({ loteId: lote.id, ...SEAL })).rejects.toThrow(/lote_ya_sellado/);
  });

  it("exige placa, destino y responsable", async () => {
    seedRegisteredUnits(1);
    const lote = openLote(IDS.volunteer);
    await expect(sealLote({ loteId: lote.id, ...SEAL, vehiclePlate: " " })).rejects.toThrow(
      /placa_requerida/,
    );
  });
});

describe("contar al llegar", () => {
  it("no puede llegar más de lo que salió", async () => {
    const lote = await sealedLote(3);
    await expect(
      arriveLote({
        loteId: lote.id,
        actorId: IDS.volunteer,
        counts: [{ productType: "lentejas", arrivedQty: 4 }],
        note: "",
        evidenceId: "ev-llegada",
        evidenceHash: "b".repeat(64),
      }),
    ).rejects.toThrow(/conteo_mayor_que_salida/);
  });

  it("un faltante sin explicación no pasa", async () => {
    const lote = await sealedLote(3);
    await expect(
      arriveLote({
        loteId: lote.id,
        actorId: IDS.volunteer,
        counts: [{ productType: "lentejas", arrivedQty: 1 }],
        note: "   ",
        evidenceId: "ev-llegada",
        evidenceHash: "b".repeat(64),
      }),
    ).rejects.toThrow(/nota_requerida/);
  });

  it("con nota, el faltante queda registrado", async () => {
    const lote = await sealedLote(3);
    await arriveLote({
      loteId: lote.id,
      actorId: IDS.volunteer,
      counts: [{ productType: "lentejas", arrivedQty: 1 }],
      note: "2 cajas mojadas se descartaron en la vía",
      evidenceId: "ev-llegada",
      evidenceHash: "b".repeat(64),
    });
    expect(lote.status).toBe("arrived");
    expect(store.linesFor(lote.id)[0].arrivedQty).toBe(1);
    expect(lote.arrivalNote).toMatch(/mojadas/);
  });

  it("llegar completo no pide nota", async () => {
    const lote = await sealedLote(3);
    await arriveLote({
      loteId: lote.id,
      actorId: IDS.volunteer,
      counts: [{ productType: "lentejas", arrivedQty: 3 }],
      note: "",
      evidenceId: "ev-llegada",
      evidenceHash: "b".repeat(64),
    });
    expect(lote.status).toBe("arrived");
  });

  it("no se cuenta un lote que no ha salido", async () => {
    seedRegisteredUnits(1);
    const lote = openLote(IDS.volunteer);
    await expect(
      arriveLote({
        loteId: lote.id,
        actorId: IDS.volunteer,
        counts: [{ productType: "lentejas", arrivedQty: 1 }],
        note: "",
        evidenceId: "ev",
        evidenceHash: "b".repeat(64),
      }),
    ).rejects.toThrow(/lote_no_sellado/);
  });
});

describe("cerrar con la entrega", () => {
  const DELIVER = {
    actorId: IDS.volunteer,
    deliveryPoint: "Albergue San José · Quibdó",
    families: 20,
    confirmation: "Firma del receptor",
    evidenceId: "ev-entrega",
    evidenceHash: "c".repeat(64),
  };

  it("los tres momentos quedan anclados en orden", async () => {
    const lote = await sealedLote(2);
    await arriveLote({
      loteId: lote.id,
      actorId: IDS.volunteer,
      counts: [{ productType: "lentejas", arrivedQty: 2 }],
      note: "",
      evidenceId: "ev-llegada",
      evidenceHash: "b".repeat(64),
    });
    await deliverLote({ loteId: lote.id, ...DELIVER });

    expect(lote.status).toBe("delivered");
    expect(lote.families).toBe(20);
    expect(store.custodyFor(lote.id).map((c) => c.kind)).toEqual([
      "departure",
      "arrival",
      "delivery",
    ]);
  });

  it("no se entrega un lote que no ha llegado", async () => {
    const lote = await sealedLote(1);
    await expect(deliverLote({ loteId: lote.id, ...DELIVER })).rejects.toThrow(/lote_no_ha_llegado/);
  });

  it("exige al menos una familia", async () => {
    const lote = await sealedLote(1);
    await arriveLote({
      loteId: lote.id,
      actorId: IDS.volunteer,
      counts: [{ productType: "lentejas", arrivedQty: 1 }],
      note: "",
      evidenceId: "ev-llegada",
      evidenceHash: "b".repeat(64),
    });
    await expect(deliverLote({ loteId: lote.id, ...DELIVER, families: 0 })).rejects.toThrow(
      /familias_min_1/,
    );
  });
});
