import { describe, expect, it } from "vitest";
import { canonicalGeo, formatGeo, parseGeo, sealHash } from "@/domain/geo";

const BOGOTA = { lat: "4.6097", lon: "-74.0817", accuracyM: "12", capturedAt: "2026-03-12T14:32:00.000Z" };

describe("parseGeo", () => {
  it("lee un punto de un formulario", () => {
    const geo = parseGeo(BOGOTA);
    expect(geo).toEqual({
      lat: 4.6097,
      lon: -74.0817,
      accuracyM: 12,
      capturedAt: "2026-03-12T14:32:00.000Z",
    });
  });

  it("no inventa un punto cuando no viene", () => {
    expect(parseGeo({})).toBeUndefined();
    expect(parseGeo({ lat: "4.6", lon: "" })).toBeUndefined();
  });

  it("descarta coordenadas fuera del mundo", () => {
    expect(parseGeo({ ...BOGOTA, lat: "91" })).toBeUndefined();
    expect(parseGeo({ ...BOGOTA, lon: "181" })).toBeUndefined();
  });

  it("descarta una precisión que no es una lectura de GPS", () => {
    expect(parseGeo({ ...BOGOTA, accuracyM: "0" })).toBeUndefined();
    expect(parseGeo({ ...BOGOTA, accuracyM: "-5" })).toBeUndefined();
    expect(parseGeo({ ...BOGOTA, accuracyM: "500000" })).toBeUndefined();
  });

  it("cae a la hora actual si el timestamp no sirve", () => {
    const geo = parseGeo({ ...BOGOTA, capturedAt: "no es una fecha" });
    expect(geo).toBeDefined();
    expect(Number.isNaN(new Date(geo!.capturedAt).getTime())).toBe(false);
  });
});

describe("sealHash", () => {
  it("sin lugar, el sello es la huella de la foto — los registros viejos siguen verificando", () => {
    expect(sealHash("abc123")).toBe("abc123");
  });

  it("con lugar, el sello cambia: la foto y el punto quedan atados", () => {
    const geo = parseGeo(BOGOTA)!;
    const seal = sealHash("abc123", geo);
    expect(seal).not.toBe("abc123");
    expect(seal).toHaveLength(64);
  });

  it("es estable: el mismo punto da el mismo sello", () => {
    const a = sealHash("abc123", parseGeo(BOGOTA)!);
    const b = sealHash("abc123", parseGeo(BOGOTA)!);
    expect(a).toBe(b);
  });

  it("mover el punto mueve el sello, que es lo que lo hace inalterable", () => {
    const here = sealHash("abc123", parseGeo(BOGOTA)!);
    const there = sealHash("abc123", parseGeo({ ...BOGOTA, lat: "4.6098" })!);
    expect(here).not.toBe(there);
  });

  it("la misma foto en dos lugares son dos sellos", () => {
    const bogota = sealHash("foto", parseGeo(BOGOTA)!);
    const medellin = sealHash("foto", parseGeo({ ...BOGOTA, lat: "6.2442", lon: "-75.5812" })!);
    expect(bogota).not.toBe(medellin);
  });
});

describe("presentación", () => {
  it("la forma canónica no depende de cómo llegaron los números", () => {
    const a = canonicalGeo(parseGeo(BOGOTA)!);
    const b = canonicalGeo(parseGeo({ ...BOGOTA, lat: "4.60970", accuracyM: "12.00" })!);
    expect(a).toBe(b);
  });

  it("se lee como coordenadas con su margen", () => {
    expect(formatGeo(parseGeo(BOGOTA)!)).toBe("4.609700, -74.081700 · ±12 m");
  });
});
