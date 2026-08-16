"use client";

import { useEffect, useState } from "react";
import { api, type Me } from "@/ui/api";

export type MeState = { me: Me | null; loading: boolean };

/** Sesión actual. `me === null` con `loading === false` significa anónimo. */
export function useMe(): MeState {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .me()
      .then((m) => alive && setMe(m))
      .catch(() => alive && setMe(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return { me, loading };
}
