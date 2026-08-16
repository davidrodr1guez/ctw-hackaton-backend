import crypto from "node:crypto";
import type {
  Actor,
  AnchorEvent,
  CustodyAnchor,
  Donation,
  Evidence,
  Inference,
  KitRequest,
  Lote,
  LoteLine,
  ProductType,
  RecognitionModel,
  RegisteredUnit,
  RequestItem,
} from "@/domain/types";

function hashPassword(password: string): string {
  const salt = "ctw-demo-salt";
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

export const IDS = {
  entity: "00000000-0000-4000-8000-000000000001",
  donor: "00000000-0000-4000-8000-000000000002",
  volunteer: "00000000-0000-4000-8000-000000000003",
  request: "00000000-0000-4000-8000-000000000010",
  item: "00000000-0000-4000-8000-000000000011",
  donation: "00000000-0000-4000-8000-000000000020",
};

export const CATALOG: ProductType[] = [
  { code: "lentejas", label: "Paquete de lentejas", kit: "alimentacion", clipPrompts: ["bag of lentils", "paquete de lentejas"], active: true },
  { code: "arroz", label: "Arroz", kit: "alimentacion", clipPrompts: ["bag of rice", "arroz"], active: true },
  { code: "atun", label: "Atún en lata", kit: "alimentacion", clipPrompts: ["canned tuna", "lata de atun"], active: true },
  { code: "aceite", label: "Aceite", kit: "alimentacion", clipPrompts: ["cooking oil bottle", "aceite de cocina"], active: true },
  { code: "avena", label: "Avena", kit: "alimentacion", clipPrompts: ["oats", "avena"], active: true },
  { code: "leche", label: "Leche", kit: "alimentacion", clipPrompts: ["milk carton", "leche"], active: true },
  { code: "pasta", label: "Pasta", kit: "alimentacion", clipPrompts: ["pasta package", "pasta"], active: true },
  { code: "frijoles", label: "Frijoles", kit: "alimentacion", clipPrompts: ["beans", "frijoles"], active: true },
  { code: "jabon", label: "Jabón", kit: "aseo", clipPrompts: ["bar of soap", "jabon"], active: true },
  { code: "pasta_dental", label: "Pasta dental", kit: "aseo", clipPrompts: ["toothpaste", "pasta dental"], active: true },
  { code: "champu", label: "Champú", kit: "aseo", clipPrompts: ["shampoo bottle", "champu"], active: true },
  { code: "toallas_humedas", label: "Toallas húmedas", kit: "aseo", clipPrompts: ["wet wipes", "toallas humedas"], active: true },
  { code: "papel_higienico", label: "Papel higiénico", kit: "aseo", clipPrompts: ["toilet paper", "papel higienico"], active: true },
  { code: "cepillo_dental", label: "Cepillo dental", kit: "aseo", clipPrompts: ["toothbrush", "cepillo de dientes"], active: true },
];

export class Store {
  actors = new Map<string, Actor>();
  productTypes = new Map<string, ProductType>();
  models = new Map<string, RecognitionModel>();
  requests = new Map<string, KitRequest>();
  items = new Map<string, RequestItem>();
  donations = new Map<string, Donation>();
  evidence = new Map<string, Evidence>();
  inferences = new Map<string, Inference>();
  units = new Map<string, RegisteredUnit>();
  lotes = new Map<string, Lote>();
  loteLines = new Map<string, LoteLine>();
  anchors = new Map<string, AnchorEvent>();
  custody = new Map<string, CustodyAnchor>();
  chain = new Map<string, { donationId: string; requestId: string; evidenceHash: string; actorHash: string; registeredAt: number }>();

  reset(demoPassword = "demo123") {
    this.actors.clear();
    this.productTypes.clear();
    this.models.clear();
    this.requests.clear();
    this.items.clear();
    this.donations.clear();
    this.evidence.clear();
    this.inferences.clear();
    this.units.clear();
    this.lotes.clear();
    this.loteLines.clear();
    this.anchors.clear();
    this.custody.clear();
    this.chain.clear();
    this.seed(demoPassword);
  }

  seed(demoPassword = "demo123") {
    const now = new Date().toISOString();
    const passwordHash = hashPassword(demoPassword);
    this.actors.set(IDS.entity, {
      id: IDS.entity,
      email: "cruzroja@demo.local",
      role: "entity",
      passwordHash,
      createdAt: now,
    });
    this.actors.set(IDS.donor, {
      id: IDS.donor,
      email: "donante@demo.local",
      role: "donor",
      passwordHash,
      createdAt: now,
    });
    this.actors.set(IDS.volunteer, {
      id: IDS.volunteer,
      email: "voluntario@demo.local",
      role: "volunteer",
      passwordHash,
      createdAt: now,
    });
    for (const p of CATALOG) this.productTypes.set(p.code, p);
    this.models.set("clip-vit-base-patch32", {
      id: "clip-vit-base-patch32",
      version: "openai/clip-vit-base-patch32",
      threshold: 0.8,
      deployedAt: now,
    });
    this.requests.set(IDS.request, {
      id: IDS.request,
      entityId: IDS.entity,
      kit: "alimentacion",
      kitCount: 10,
      status: "open",
      createdAt: now,
    });
    this.items.set(IDS.item, {
      id: IDS.item,
      requestId: IDS.request,
      productType: "lentejas",
      maxPerKit: 10,
      reservedUnits: 2,
      registeredUnits: 0,
    });
    this.donations.set(IDS.donation, {
      id: IDS.donation,
      requestId: IDS.request,
      donorId: IDS.donor,
      productType: "lentejas",
      declaredQty: 2,
      reservedQty: 2,
      registeredQty: 0,
      status: "open",
      createdAt: now,
    });
  }

  verifyPassword(actor: Actor, password: string): boolean {
    return actor.passwordHash === hashPassword(password);
  }

  itemsFor(requestId: string): RequestItem[] {
    return [...this.items.values()].filter((i) => i.requestId === requestId);
  }

  linesFor(loteId: string): LoteLine[] {
    return [...this.loteLines.values()].filter((l) => l.loteId === loteId);
  }

  unitsIn(loteId: string): RegisteredUnit[] {
    return [...this.units.values()].filter((u) => u.loteId === loteId);
  }

  /** Unidades con prueba que todavía no salieron en ningún lote. */
  unitsReadyToShip(): RegisteredUnit[] {
    return [...this.units.values()].filter((u) => u.status === "registered" && !u.loteId);
  }

  custodyFor(loteId: string): CustodyAnchor[] {
    return [...this.custody.values()].filter((c) => c.loteId === loteId);
  }
}

/*
 * Un solo store por proceso.
 *
 * En `next dev` cada ruta se compila por separado y puede recibir su propia
 * copia de este módulo: la donación sembrada aparecía en todas (el seed corre
 * al importar), pero una inferencia creada en `/reconocer` ya no existía en
 * `/unidades` y el flujo moría con `inferencia_no_encontrada`. Colgarlo de
 * globalThis hace que todas las copias compartan el mismo estado.
 */
const globalRef = globalThis as typeof globalThis & { __ctwStore?: Store };

export const store: Store =
  globalRef.__ctwStore ??
  (() => {
    const created = new Store();
    created.seed();
    globalRef.__ctwStore = created;
    return created;
  })();

export function newId(): string {
  return crypto.randomUUID();
}
