"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

export function useGetCustomerLocations() {
  return useQuery({
    queryKey: customersQueryKeys.locations(),
    queryFn: () => customersApi.locations(),
  });
}
