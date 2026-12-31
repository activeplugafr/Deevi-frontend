"use client";

import { useQuery } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

export function useGetJob(id: string) {
  return useQuery({
    queryKey: jobsQueryKeys.detail(id),
    queryFn: () => jobsApi.get(id),
  });
}
