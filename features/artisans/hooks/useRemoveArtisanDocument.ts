"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

export function useRemoveArtisanDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => artisansApi.removeDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.documents() });
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all });
    },
  });
}
