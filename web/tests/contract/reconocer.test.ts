import { beforeEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/donaciones/[id]/reconocer/route";
import { IDS } from "@/server/db/store";
import { donorCookie, entityCookie, params, PNG, GIF, reset } from "../helpers";

beforeEach(() => reset());

describe("POST /api/donaciones/{id}/reconocer", () => {
  it("returns inference not fact for lentejas png", async () => {
    const form = new FormData();
    form.set("photo", new File([PNG], "lentejas.png", { type: "image/png" }));
    const res = await POST(
      new Request("http://local/r", { method: "POST", headers: { cookie: donorCookie() }, body: form }),
      params(IDS.donation),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.isFact).toBe(false);
    expect(body.proposedType).toBe("lentejas");
    expect(body.proposedKit).toBe("alimentacion");
    expect(body.outcome).toBe("suggestion");
  });

  it("rejects gif without inference", async () => {
    const form = new FormData();
    form.set("photo", new File([GIF], "x.gif", { type: "image/gif" }));
    const res = await POST(
      new Request("http://local/r", { method: "POST", headers: { cookie: donorCookie() }, body: form }),
      params(IDS.donation),
    );
    expect(res.status).toBe(400);
  });

  it("rejects entity role", async () => {
    const form = new FormData();
    form.set("photo", new File([PNG], "lentejas.png", { type: "image/png" }));
    const res = await POST(
      new Request("http://local/r", { method: "POST", headers: { cookie: entityCookie() }, body: form }),
      params(IDS.donation),
    );
    expect(res.status).toBe(403);
  });
});
