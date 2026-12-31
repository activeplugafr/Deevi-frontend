"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

export function useUpdateArtisanProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Record<string, unknown>) => artisansApi.update(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all });
    },
  });
}
