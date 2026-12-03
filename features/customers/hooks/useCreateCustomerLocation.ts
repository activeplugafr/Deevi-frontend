"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";
import type { CreateLocationInput } from "../types";

/** A new location can also become the profile default, so both caches go stale. */
export function useCreateCustomerLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateLocationInput) => customersApi.createLocation(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.locations() }),
        queryClient.invalidateQueries({ queryKey: customersQueryKeys.me() }),
      ]);
    },
  });
}
