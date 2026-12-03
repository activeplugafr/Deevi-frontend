"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

export function useGetAdminReport(id: string) {
  return useQuery({
    queryKey: adminQueryKeys.report(id),
    queryFn: () => adminApi.report(id),
    enabled: Boolean(id),
  });
}
