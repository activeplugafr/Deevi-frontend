"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";
import type { CustomerArtisanListParams } from "../types";

export function useGetCustomerArtisans(params?: CustomerArtisanListParams) {
  return useQuery({
    queryKey: customersQueryKeys.artisanList(params),
    queryFn: () => customersApi.artisans(params),
    // keeps the current page on screen while the next one loads
    placeholderData: keepPreviousData,
  });
}
