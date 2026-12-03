"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";
import type { AddVerificationDocumentInput } from "../types";

export function useAddArtisanDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddVerificationDocumentInput) => artisansApi.addDocument(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.documents() });
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all });
    },
  });
}
