"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";
import type { JobListParams } from "../types";

/** Jobs the signed-in artisan is engaged on. `page` resets whenever filters change. */
export function useGetEngagements(filters?: Omit<JobListParams, "page">) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: JobListParams = { ...filters, page };

  const query = useQuery({
    queryKey: jobsQueryKeys.engagements(params),
    queryFn: () => jobsApi.engagements(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
