"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications.api";
import { applicationsQueryKeys } from "../api/applications.query-keys";
import { jobsQueryKeys } from "@/features/jobs/api/jobs.query-keys";

/** Selecting an applicant creates the engagement and closes the others out. */
export function useSelectApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, agreedPrice }: { id: string; agreedPrice?: number }) =>
      applicationsApi.select(id, agreedPrice),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
