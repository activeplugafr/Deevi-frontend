"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

export function useGetSavedArtisans() {
  return useQuery({
    queryKey: customersQueryKeys.saved(),
    queryFn: () => customersApi.savedArtisans(),
  });
}
