"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

/** Customer confirms the job is finished, which closes the engagement. */
export function useConfirmJobCompletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (engagementId: string) => jobsApi.complete(engagementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
