import { beforeEach, describe, expect, it } from "vitest";
import { POST as DECLARE } from "@/app/api/donaciones/route";
import { POST as CANCEL } from "@/app/api/donaciones/[id]/cancel/route";
import { POST as RECON } from "@/app/api/donaciones/[id]/reconocer/route";
import { POST as UNIT } from "@/app/api/donaciones/[id]/unidades/route";
import { IDS, store } from "@/server/db/store";
import { donorCookie, params, PNG, reset } from "../helpers";

beforeEach(() => reset());

async function confirmLentejas(name: string) {
  const form = new FormData();
  const payload = Buffer.concat([PNG, Buffer.from(name)]);
  form.set("photo", new File([payload], `${name}.png`, { type: "image/png" }));
  const rec = await RECON(
    new Request("http://local/r", { method: "POST", headers: { cookie: donorCookie() }, body: form }),
    params(IDS.donation),
  );
  const inf = await rec.json();
  return UNIT(
    new Request("http://local/u", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: donorCookie() },
      body: JSON.stringify({ inferenceId: inf.id, action: "confirm" }),
    }),
    params(IDS.donation),
  );
}

describe("donaciones API", () => {
  it("opens a visit without reserving quota", async () => {
    const registered = store.items.get(IDS.item)!.registeredUnits;
    const res = await DECLARE(
      new Request("http://local/d", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: donorCookie() },
        body: JSON.stringify({ requestId: IDS.request }),
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.status).toBe("open");
    expect(body.registeredQty).toBe(0);
    expect(store.items.get(IDS.item)!.registeredUnits).toBe(registered);
  });

  it("opens even when remaining is already 0", async () => {
    store.items.get(IDS.item)!.registeredUnits = 100;
    const res = await DECLARE(
      new Request("http://local/d", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: donorCookie() },
        body: JSON.stringify({ requestId: IDS.request }),
      }),
    );
    expect(res.status).toBe(201);
  });

  it("confirms unit after recognize", async () => {
    const unit = await confirmLentejas("lentejas");
    expect(unit.status).toBe(201);
    const body = await unit.json();
    expect(body.status).toBe("registered");
    expect(body.txHash).toBeTruthy();
    expect(store.items.get(IDS.item)!.registeredUnits).toBe(1);
  });

  it("rejects register when remaining is 0", async () => {
    store.requests.get(IDS.request)!.kitCount = 1;
    store.items.get(IDS.item)!.maxPerKit = 2;
    expect((await confirmLentejas("lentejas-0")).status).toBe(201);
    expect((await confirmLentejas("lentejas-1")).status).toBe(201);
    const third = await confirmLentejas("lentejas-2");
    expect(third.status).toBe(409);
    expect((await third.json()).error).toBe("techo_agotado");
  });

  it("cancels a visit without changing registered quota", async () => {
    const before = store.items.get(IDS.item)!.registeredUnits;
    const res = await CANCEL(
      new Request("http://local/c", { method: "POST", headers: { cookie: donorCookie() } }),
      params(IDS.donation),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe("cancelled");
    expect(store.items.get(IDS.item)!.registeredUnits).toBe(before);
  });
});
