"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";

/** Returns true once zustand's persist middleware has rehydrated from storage. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setHydrated(true));
    if (useStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return hydrated;
}
