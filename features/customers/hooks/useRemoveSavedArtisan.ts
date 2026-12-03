"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

export function useRemoveSavedArtisan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (artisanId: string) => customersApi.removeSavedArtisan(artisanId),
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
