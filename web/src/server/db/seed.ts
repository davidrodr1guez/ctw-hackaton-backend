import { CATALOG, store } from "@/server/db/store";

export function seed() {
  store.reset();
  return {
    actors: store.actors.size,
    productTypes: CATALOG.length,
    donations: store.donations.size,
  };
}

if (require.main === module) {
  console.log(seed());
}
