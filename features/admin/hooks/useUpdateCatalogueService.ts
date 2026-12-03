"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import { catalogueQueryKeys } from "@/features/catalogue/api/catalogue.query-keys";

export function useUpdateCatalogueService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Record<string, unknown> }) =>
      adminApi.updateService(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.catalogueRoot() }),
        queryClient.invalidateQueries({ queryKey: catalogueQueryKeys.all }),
      ]);
    },
  });
}
