import { beforeEach, describe, expect, it } from "vitest";
import { validateImage } from "@/domain/image-policy";
import { HttpError } from "@/server/errors";
import { GIF, PNG } from "../helpers";

describe("image policy", () => {
  it("accepts png", () => {
    expect(validateImage(PNG)).toBe("image/png");
  });

  it("rejects gif", () => {
    expect(() => validateImage(GIF)).toThrow(HttpError);
  });

  it("rejects empty", () => {
    expect(() => validateImage(Buffer.alloc(0))).toThrow(HttpError);
  });

  it("rejects oversize", () => {
    const big = Buffer.concat([PNG, Buffer.alloc(8 * 1024 * 1024)]);
    expect(() => validateImage(big)).toThrow(HttpError);
  });
});
