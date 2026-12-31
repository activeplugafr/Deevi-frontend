"use client";

import { useAuth } from "@/lib/auth/context";
import { useGetArtisanApplicationStatus } from "./useGetArtisanApplicationStatus";

/**
 * Resolves an artisan's verification status, preferring the live application
 * record but falling back to the auth principal. Used to gate the feed.
 *
 * A failed application-status request is treated as "no record" — the auth
 * principal then decides — so the gate never blocks on a network blip.
 */
export function useArtisanVerificationStatus() {
  const { user } = useAuth();
  const query = useGetArtisanApplicationStatus();

  const data = query.data ?? null;
  const status = data?.status ?? user?.artisanVerificationStatus ?? "PENDING";

  return {
    status: String(status).toUpperCase(),
    isApproved: String(status).toUpperCase() === "APPROVED",
    application: data,
    loading: query.isLoading,
    reload: query.refetch,
  };
}
