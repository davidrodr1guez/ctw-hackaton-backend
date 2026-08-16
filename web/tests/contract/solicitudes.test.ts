import { beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/solicitudes/route";
import { GET as GET_ONE } from "@/app/api/solicitudes/[id]/route";
import { donorCookie, entityCookie, params, reset } from "../helpers";

beforeEach(() => reset());

describe("solicitudes API", () => {
  it("entity can publish and techo is 100", async () => {
    const res = await POST(
      new Request("http://local/s", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: entityCookie() },
        body: JSON.stringify({
          kit: "alimentacion",
          kitCount: 10,
          items: [{ productType: "lentejas", maxPerKit: 10 }],
        }),
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.items[0].ceiling).toBe(100);
    expect(body.items[0].remaining).toBe(100);
    const one = await GET_ONE(new Request("http://local/s", { headers: { cookie: entityCookie() } }), params(body.id));
    expect(one.status).toBe(200);
  });

  it("donor cannot publish", async () => {
    const res = await POST(
      new Request("http://local/s", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: donorCookie() },
        body: JSON.stringify({ kit: "alimentacion", kitCount: 1, items: [{ productType: "lentejas", maxPerKit: 1 }] }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it("lists solicitudes", async () => {
    const res = await GET(new Request("http://local/s", { headers: { cookie: donorCookie() } }));
    expect(res.status).toBe(200);
    const rows = await res.json();
    expect(rows.length).toBeGreaterThan(0);
  });
});
