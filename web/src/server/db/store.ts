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
  { code: "azucar", label: "Azúcar", kit: "alimentacion", clipPrompts: ["bag of sugar", "azucar"], active: true },
  { code: "agua", label: "Agua embotellada", kit: "alimentacion", clipPrompts: ["bottled water", "botella de agua"], active: true },
  { code: "jabon", label: "Jabón", kit: "aseo", clipPrompts: ["bar of soap", "jabon"], active: true },
  { code: "pasta_dental", label: "Pasta dental", kit: "aseo", clipPrompts: ["toothpaste", "pasta dental"], active: true },
  { code: "champu", label: "Champú", kit: "aseo", clipPrompts: ["shampoo bottle", "champu"], active: true },
  { code: "toallas_humedas", label: "Toallas húmedas", kit: "aseo", clipPrompts: ["wet wipes", "toallas humedas"], active: true },
  { code: "papel_higienico", label: "Papel higiénico", kit: "aseo", clipPrompts: ["toilet paper", "papel higienico"], active: true },
  { code: "cepillo_dental", label: "Cepillo dental", kit: "aseo", clipPrompts: ["toothbrush", "cepillo de dientes"], active: true },
  { code: "camiseta", label: "Camiseta", kit: "ropa", clipPrompts: ["t-shirt", "camiseta"], active: true },
  { code: "pantalon", label: "Pantalón", kit: "ropa", clipPrompts: ["pants", "pantalon"], active: true },
  { code: "zapatos", label: "Zapatos", kit: "ropa", clipPrompts: ["shoes", "zapatos"], active: true },
  { code: "calcetines", label: "Calcetines", kit: "ropa", clipPrompts: ["socks", "calcetines"], active: true },
  { code: "panales", label: "Pañales", kit: "bebe", clipPrompts: ["pack of diapers", "panales"], active: true },
  { code: "leche_formula", label: "Leche de fórmula", kit: "bebe", clipPrompts: ["baby formula", "leche de formula"], active: true },
  { code: "toallitas_bebe", label: "Toallitas para bebé", kit: "bebe", clipPrompts: ["baby wipes", "toallitas de bebe"], active: true },
  { code: "cobija", label: "Cobija", kit: "abrigo", clipPrompts: ["blanket", "cobija"], active: true },
  { code: "chaqueta", label: "Chaqueta", kit: "abrigo", clipPrompts: ["jacket", "chaqueta"], active: true },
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
    const demos: { id: string; kit: ProductType["kit"]; productType: string; itemId: string }[] = [
      { id: IDS.request, kit: "alimentacion", productType: "lentejas", itemId: IDS.item },
      { id: "00000000-0000-4000-8000-000000000012", kit: "aseo", productType: "jabon", itemId: "00000000-0000-4000-8000-000000000013" },
      { id: "00000000-0000-4000-8000-000000000014", kit: "ropa", productType: "camiseta", itemId: "00000000-0000-4000-8000-000000000015" },
      { id: "00000000-0000-4000-8000-000000000016", kit: "bebe", productType: "panales", itemId: "00000000-0000-4000-8000-000000000017" },
      { id: "00000000-0000-4000-8000-000000000018", kit: "abrigo", productType: "cobija", itemId: "00000000-0000-4000-8000-000000000019" },
    ];
    for (const demo of demos) {
      this.requests.set(demo.id, {
        id: demo.id,
        entityId: IDS.entity,
        kit: demo.kit,
        kitCount: 10,
        status: "open",
        createdAt: now,
      });
      this.items.set(demo.itemId, {
        id: demo.itemId,
        requestId: demo.id,
        productType: demo.productType,
        maxPerKit: 10,
        reservedUnits: 0,
        registeredUnits: 0,
      });
    }
    this.donations.set(IDS.donation, {
      id: IDS.donation,
      requestId: IDS.request,
      donorId: IDS.donor,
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

  unitsReadyToShip(): RegisteredUnit[] {
    return [...this.units.values()].filter((u) => u.status === "registered" && !u.loteId);
  }

  custodyFor(loteId: string): CustodyAnchor[] {
    return [...this.custody.values()].filter((c) => c.loteId === loteId);
  }
}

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
