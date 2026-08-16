import { beforeEach, describe, expect, it } from "vitest";
import { POST as DECLARE } from "@/app/api/donaciones/route";
import { POST as CANCEL } from "@/app/api/donaciones/[id]/cancel/route";
import { POST as RECON } from "@/app/api/donaciones/[id]/reconocer/route";
import { POST as UNIT } from "@/app/api/donaciones/[id]/unidades/route";
import { IDS } from "@/server/db/store";
import { donorCookie, params, PNG, reset } from "../helpers";

beforeEach(() => reset());

describe("donaciones API", () => {
  it("declares donation", async () => {
    const res = await DECLARE(
      new Request("http://local/d", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: donorCookie() },
        body: JSON.stringify({ requestId: IDS.request, productType: "lentejas", quantity: 1 }),
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.remainingQty).toBe(1);
    expect(body.status).toBe("open");
  });

  it("rejects over ceiling", async () => {
    const res = await DECLARE(
      new Request("http://local/d", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: donorCookie() },
        body: JSON.stringify({ requestId: IDS.request, productType: "lentejas", quantity: 99 }),
      }),
    );
    expect(res.status).toBe(409);
  });

  it("confirms unit after recognize", async () => {
    const form = new FormData();
    form.set("photo", new File([PNG], "lentejas.png", { type: "image/png" }));
    const rec = await RECON(
      new Request("http://local/r", { method: "POST", headers: { cookie: donorCookie() }, body: form }),
      params(IDS.donation),
    );
    const inf = await rec.json();
    const unit = await UNIT(
      new Request("http://local/u", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: donorCookie() },
        body: JSON.stringify({ inferenceId: inf.id, action: "confirm" }),
      }),
      params(IDS.donation),
    );
    expect(unit.status).toBe(201);
    const body = await unit.json();
    expect(body.status).toBe("registered");
    expect(body.txHash).toBeTruthy();
  });

  it("third unit on N=2 is 409", async () => {
    for (let i = 0; i < 2; i++) {
      const form = new FormData();
      const payload = Buffer.concat([PNG, Buffer.from([i])]);
      form.set("photo", new File([payload], `lentejas-${i}.png`, { type: "image/png" }));
      const rec = await RECON(
        new Request("http://local/r", { method: "POST", headers: { cookie: donorCookie() }, body: form }),
        params(IDS.donation),
      );
      const inf = await rec.json();
      const unit = await UNIT(
        new Request("http://local/u", {
          method: "POST",
          headers: { "Content-Type": "application/json", cookie: donorCookie() },
          body: JSON.stringify({ inferenceId: inf.id, action: "confirm" }),
        }),
        params(IDS.donation),
      );
      expect(unit.status).toBe(201);
    }
    const form = new FormData();
    form.set("photo", new File([PNG], "lentejas-3.png", { type: "image/png" }));
    const rec = await RECON(
      new Request("http://local/r", { method: "POST", headers: { cookie: donorCookie() }, body: form }),
      params(IDS.donation),
    );
    expect(rec.status).toBe(409);
  });

  it("cancels incomplete and releases reserve", async () => {
    const res = await CANCEL(
      new Request("http://local/c", { method: "POST", headers: { cookie: donorCookie() } }),
      params(IDS.donation),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("cancelled");
  });
});
