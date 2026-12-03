"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

export function useRemoveCustomerLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => customersApi.removeLocation(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.locations() }),
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.me() }),
      ]);
    },
  });
}
