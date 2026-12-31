"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth/context";
import { registerServiceWorker, syncPushSubscriptionWithBackend } from "@/lib/push";

export function PushRegistrar() {
  const { status } = useAuth();
  const syncedForUser = useRef(false);

  useEffect(() => {
    if (status !== "authenticated") {
      syncedForUser.current = false;
      return;
    }
    if (syncedForUser.current) return;
    syncedForUser.current = true;

    void (async () => {
      try {
        await registerServiceWorker();
        await syncPushSubscriptionWithBackend();
      } catch {
        // Best-effort: push registration should never break app startup.
      }
    })();
  }, [status]);

  return null;
}
