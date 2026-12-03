"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications.api";
import { applicationsQueryKeys } from "../api/applications.query-keys";
import { jobsQueryKeys } from "@/features/jobs/api/jobs.query-keys";
import type { CreateApplicationInput } from "../types";

export function useApplyToJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateApplicationInput) => applicationsApi.apply(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
    },
  });
}
