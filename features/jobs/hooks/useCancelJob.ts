"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

export function useCancelJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      jobsApi.cancel(id, reason),
    onSuccess: (_job, { id }) => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.myJobsRoot() });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.feedRoot() });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.engagementsRoot() });
    },
  });
}
