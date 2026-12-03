"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import type { AdminJobListParams } from "../types";

export function useGetAdminJobs(filters?: Omit<AdminJobListParams, "page">) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: AdminJobListParams = { ...filters, page };

  const query = useQuery({
    queryKey: adminQueryKeys.jobs(params),
    queryFn: () => adminApi.jobs(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
