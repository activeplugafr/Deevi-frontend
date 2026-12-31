"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

export function useStartEngagement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (engagementId: string) => jobsApi.start(engagementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
