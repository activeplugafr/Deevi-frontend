"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";
import type { UpdateCustomerProfileInput } from "../types";

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateCustomerProfileInput) => customersApi.update(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersQueryKeys.me() });
    },
  });
}
