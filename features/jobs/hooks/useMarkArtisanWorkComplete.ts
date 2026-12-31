"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "../api/jobs.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";

/** Artisan marks their side of the work done; the customer still has to confirm. */
export function useMarkArtisanWorkComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (engagementId: string) => jobsApi.artisanComplete(engagementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
