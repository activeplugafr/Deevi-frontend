"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications.api";
import { applicationsQueryKeys } from "../api/applications.query-keys";

export function useShortlistApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => applicationsApi.shortlist(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: applicationsQueryKeys.all });
      queryClient.invalidateQueries({
        queryKey: applicationsQueryKeys.detail(id),
      });
    },
  });
}
