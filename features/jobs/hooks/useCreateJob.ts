"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";
import type { CreateJobInput } from "../types";

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateJobInput) => jobsApi.create(input),
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.myJobsRoot() });
      if (job?.id) {
        queryClient.invalidateQueries({ queryKey: jobsQueryKeys.detail(job.id) });
      }
    },
  });
}
