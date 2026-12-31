"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

export function useGetAdminJob(id: string) {
  return useQuery({
    queryKey: adminQueryKeys.job(id),
    queryFn: () => adminApi.job(id),
    enabled: Boolean(id),
  });
}
