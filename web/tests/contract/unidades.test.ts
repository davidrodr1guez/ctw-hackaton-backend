import { beforeEach, describe, expect, it } from "vitest";
import { POST as RECON } from "@/app/api/donaciones/[id]/reconocer/route";
import { POST as UNIT } from "@/app/api/donaciones/[id]/unidades/route";
import { GET as GET_UNIT } from "@/app/api/unidades/[id]/route";
import { POST as VERIFY } from "@/app/api/unidades/[id]/verificar/route";
import { IDS } from "@/server/db/store";
import { donorCookie, params, PNG, reset } from "../helpers";

beforeEach(() => reset());

describe("unidades API", () => {
  async function registerOne() {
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
    return unit.json();
  }

  it("ficha separates fact evidence inference", async () => {
    const created = await registerOne();
    const res = await GET_UNIT(
      new Request("http://local/g", { headers: { cookie: donorCookie() } }),
      params(created.id),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.fact.eventType).toBe("unit_registered");
    expect(body.inference.isFact).toBe(false);
    expect(body.evidence.sha256).toHaveLength(64);
  });

  it("verify matches hash and no public photo", async () => {
    const created = await registerOne();
    const res = await VERIFY(
      new Request("http://local/v", { method: "POST", headers: { cookie: donorCookie() } }),
      params(created.id),
    );
    const body = await res.json();
    expect(body.onChain).toBe(true);
    expect(body.hashMatches).toBe(true);
    expect(body.publicRecordHasPhoto).toBe(false);
  });
});
