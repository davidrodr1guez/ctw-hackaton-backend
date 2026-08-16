import { describe, expect, it } from "vitest";
import { ceiling, remaining } from "@/domain/techo";

describe("techo", () => {
  it("ceiling is kits * max", () => {
    expect(ceiling(10, 10)).toBe(100);
  });

  it("remaining subtracts registered units only", () => {
    expect(
      remaining(10, {
        id: "1",
        requestId: "r",
        productType: "lentejas",
        maxPerKit: 10,
        reservedUnits: 50,
        registeredUnits: 2,
      }),
    ).toBe(98);
  });
});
