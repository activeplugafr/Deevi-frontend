"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

/** Artisan accepts a selected application and starts the engagement. */
export function useAcceptEngagement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (engagementId: string) => jobsApi.accept(engagementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
