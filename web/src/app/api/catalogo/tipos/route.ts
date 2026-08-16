import { CATALOG } from "@/server/db/store";
import { jsonOk } from "@/server/errors";

export async function GET() {
  return jsonOk(
    CATALOG.filter((p) => p.active).map((p) => ({
      code: p.code,
      label: p.label,
      kit: p.kit,
    })),
  );
}
