"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

export function useDeclineEngagement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      jobsApi.decline(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
