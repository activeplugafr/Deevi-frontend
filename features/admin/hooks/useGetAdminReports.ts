"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import type { AdminReportListParams } from "../types";

export function useGetAdminReports(
  filters?: Omit<AdminReportListParams, "page">,
) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: AdminReportListParams = { ...filters, page };

  const query = useQuery({
    queryKey: adminQueryKeys.reports(params),
    queryFn: () => adminApi.reports(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
