"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

export function usePublishJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobsApi.publish(id),
    onSuccess: (_job, id) => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.myJobsRoot() });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.feedRoot() });
    },
  });
}
