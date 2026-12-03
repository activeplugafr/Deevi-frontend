"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import { catalogueQueryKeys } from "@/features/catalogue/api/catalogue.query-keys";

/** Catalogue edits are visible to every signed-out browse surface too. */
function useInvalidateCatalogue() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.catalogueRoot() }),
      queryClient.invalidateQueries({ queryKey: catalogueQueryKeys.all }),
    ]);
}

export function useCreateCatalogueCategory() {
  const invalidate = useInvalidateCatalogue();

  return useMutation({
    mutationFn: (input: Record<string, unknown>) => adminApi.createCategory(input),
    onSuccess: invalidate,
  });
}
