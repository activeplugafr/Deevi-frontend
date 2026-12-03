"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import type { AdminUserListParams } from "../types";

export function useGetAdminUsers(
  filters?: Omit<AdminUserListParams, "page">,
) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: AdminUserListParams = { ...filters, page };

  const query = useQuery({
    queryKey: adminQueryKeys.users(params),
    queryFn: () => adminApi.users(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
