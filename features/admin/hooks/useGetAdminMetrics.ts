"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

export function useGetAdminMetrics() {
  return useQuery({
    queryKey: adminQueryKeys.metrics(),
    queryFn: () => adminApi.metrics(),
  });
}
