import { beforeEach, describe, expect, it } from "vitest";
import { declareDonation, cancelDonation } from "@/domain/donation";
import { IDS, store } from "@/server/db/store";
import { remaining } from "@/domain/techo";
import { reset } from "../helpers";

beforeEach(() => reset());

describe("reserva", () => {
  it("two donors cannot exceed remaining techo", () => {
    const item = store.items.get(IDS.item)!;
    const req = store.requests.get(IDS.request)!;
    const rem = remaining(req.kitCount, item);
    declareDonation({ donorId: IDS.donor, requestId: IDS.request, productType: "lentejas", quantity: rem });
    expect(() =>
      declareDonation({ donorId: IDS.donor, requestId: IDS.request, productType: "lentejas", quantity: 1 }),
    ).toThrow();
  });

  it("cancel releases unused reservation", () => {
    const before = store.items.get(IDS.item)!.reservedUnits;
    cancelDonation(IDS.donation, IDS.donor);
    expect(store.items.get(IDS.item)!.reservedUnits).toBe(before - 2);
  });
});
