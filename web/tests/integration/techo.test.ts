import { describe, expect, it } from "vitest";
import { ceiling, remaining } from "@/domain/techo";

describe("techo", () => {
  it("ceiling is kits * max", () => {
    expect(ceiling(10, 10)).toBe(100);
  });

  it("remaining subtracts reserved", () => {
    expect(remaining(10, { id: "1", requestId: "r", productType: "lentejas", maxPerKit: 10, reservedUnits: 2, registeredUnits: 0 })).toBe(98);
  });
});
