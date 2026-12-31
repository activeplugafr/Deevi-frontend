"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

/** Submits the onboarding application for verification review. */
export function useSubmitArtisanApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (note?: string) => artisansApi.submitApplication(note),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: artisansQueryKeys.applicationStatus(),
      });
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all });
    },
  });
}
