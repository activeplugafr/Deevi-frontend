"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

export function useGetCustomerProfile() {
  return useQuery({
    queryKey: customersQueryKeys.me(),
    queryFn: () => customersApi.me(),
  });
}
