"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

/** Saving changes the saved list, that artisan's status, and any "isSaved" flag in the list. */
export function useSaveArtisan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (artisanId: string) => customersApi.saveArtisan(artisanId),
    onSuccess: async (_data, artisanId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.saved() }),
        queryClient.invalidateQueries({
          queryKey: customersQueryKeys.savedStatus(artisanId),
        }),
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.artisanLists() }),
      ]);
    },
  });
}
