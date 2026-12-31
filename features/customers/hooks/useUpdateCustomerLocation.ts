"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";
import type { CreateLocationInput } from "../types";

export function useUpdateCustomerLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreateLocationInput }) =>
      customersApi.updateLocation(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.locations() }),
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.me() }),
      ]);
    },
  });
}
