"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";
import type { JobListParams } from "../types";

/** The signed-in customer's own jobs. `page` resets whenever the filters change. */
export function useGetMyJobs(filters?: Omit<JobListParams, "page">) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: JobListParams = { ...filters, page };

  const query = useQuery({
    queryKey: jobsQueryKeys.myJobs(params),
    queryFn: () => jobsApi.mine(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
