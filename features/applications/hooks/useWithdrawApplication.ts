"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications.api";
import { applicationsQueryKeys } from "../api/applications.query-keys";
import { jobsQueryKeys } from "@/features/jobs/api/jobs.query-keys";

export function useWithdrawApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => applicationsApi.withdraw(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: applicationsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: applicationsQueryKeys.detail(id),
      });
    },
  });
}
