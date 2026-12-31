"use client";

import { useQuery } from "@tanstack/react-query";
import { customersApi } from "../api/customers.api";
import { customersQueryKeys } from "../api/customers.query-keys";

export function useGetArtisanSavedStatus(artisanId: string | undefined) {
  return useQuery({
    queryKey: customersQueryKeys.savedStatus(artisanId ?? ""),
    queryFn: () => customersApi.artisanSavedStatus(artisanId as string),
    enabled: Boolean(artisanId),
  });
}
