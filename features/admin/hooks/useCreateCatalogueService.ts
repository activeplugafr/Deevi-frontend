"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import { catalogueQueryKeys } from "@/features/catalogue/api/catalogue.query-keys";

export function useCreateCatalogueService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Record<string, unknown>) => adminApi.createService(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.catalogueRoot() }),
        queryClient.invalidateQueries({ queryKey: catalogueQueryKeys.all }),
      ]);
    },
  });
}
