import { requireActor } from "@/server/auth";
import { loteDto, openLote, shippableInventory } from "@/domain/lote";
import { jsonError, jsonOk } from "@/server/errors";
import { store } from "@/server/db/store";

/** Los lotes, más lo que hay hoy en el acopio esperando salir. */
export async function GET(req: Request) {
  try {
    requireActor(req);
    const lotes = [...store.lotes.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(loteDto);
    return jsonOk({ lotes, inventory: shippableInventory() });
  } catch (e) {
    return jsonError(e);
  }
}

/** Abre un lote con todas las unidades con prueba que aún no han salido. */
export async function POST(req: Request) {
  try {
    const actor = requireActor(req, "volunteer");
    return jsonOk(loteDto(openLote(actor.id)), 201);
  } catch (e) {
    return jsonError(e);
  }
}
