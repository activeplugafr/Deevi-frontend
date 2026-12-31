"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

export function useGetAdminUser(id: string) {
  return useQuery({
    queryKey: adminQueryKeys.user(id),
    queryFn: () => adminApi.user(id),
    enabled: Boolean(id),
  });
}
