"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { applicationsApi } from "../api/applications.api";
import { applicationsQueryKeys } from "../api/applications.query-keys";
import type { ApplicationListParams } from "../types";

/** Applications received on a job the customer posted. */
export function useGetJobApplications(
  jobPostId: string,
  filters?: Omit<ApplicationListParams, "page">,
) {
  const filterKey = JSON.stringify({ jobPostId, ...(filters ?? {}) });
  const [page, setPage] = usePage(filterKey);

  const params: ApplicationListParams = { ...filters, page };

  const query = useQuery({
    queryKey: applicationsQueryKeys.forJob(jobPostId, params),
    queryFn: () => applicationsApi.forJob(jobPostId, params),
    enabled: Boolean(jobPostId),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
