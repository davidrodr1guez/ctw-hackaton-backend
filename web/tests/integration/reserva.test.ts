import { beforeEach, describe, expect, it } from "vitest";
import { openDonation, cancelDonation } from "@/domain/donation";
import { confirmUnit } from "@/domain/units";
import { remaining } from "@/domain/techo";
import { IDS, store } from "@/server/db/store";
import { reset } from "../helpers";
import { saveEvidence, saveInference } from "@/server/db/evidence";

beforeEach(() => reset());

describe("cupo al registrar", () => {
  it("opening two visits does not consume remaining", () => {
    const item = store.items.get(IDS.item)!;
    const req = store.requests.get(IDS.request)!;
    const before = remaining(req.kitCount, item);
    openDonation({ donorId: IDS.donor, requestId: IDS.request });
    openDonation({ donorId: IDS.donor, requestId: IDS.request });
    expect(remaining(req.kitCount, item)).toBe(before);
  });

  it("cancel does not release anything because nothing was reserved", () => {
    const before = remaining(store.requests.get(IDS.request)!.kitCount, store.items.get(IDS.item)!);
    cancelDonation(IDS.donation, IDS.donor);
    expect(remaining(store.requests.get(IDS.request)!.kitCount, store.items.get(IDS.item)!)).toBe(before);
  });

  it("only a registered unit subtracts remaining", async () => {
    const req = store.requests.get(IDS.request)!;
    const item = store.items.get(IDS.item)!;
    const before = remaining(req.kitCount, item);
    const evidence = saveEvidence(Buffer.from("lentejas-unit"), "image/png");
    const inference = saveInference({
      donationId: IDS.donation,
      evidenceId: evidence.id,
      modelId: "clip-vit-base-patch32",
      modelVersion: "test",
      threshold: 0.8,
      proposedType: "lentejas",
      proposedKit: "alimentacion",
      confidence: 0.91,
      outcome: "suggestion",
    });
    await confirmUnit({
      donationId: IDS.donation,
      actorId: IDS.donor,
      inferenceId: inference.id,
      action: "confirm",
    });
    expect(remaining(req.kitCount, item)).toBe(before - 1);
  });
});
