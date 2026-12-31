"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import { catalogueQueryKeys } from "@/features/catalogue/api/catalogue.query-keys";

export function useRetireCatalogueCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminApi.retireCategory(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.catalogueRoot() }),
        queryClient.invalidateQueries({ queryKey: catalogueQueryKeys.all }),
      ]);
    },
  });
}
