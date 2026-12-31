"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

/** The full verification packet for one artisan application. */
export function useGetVerificationPacket(id: string) {
  return useQuery({
    queryKey: adminQueryKeys.verificationPacket(id),
    queryFn: () => adminApi.verificationPacket(id),
    enabled: Boolean(id),
  });
}
