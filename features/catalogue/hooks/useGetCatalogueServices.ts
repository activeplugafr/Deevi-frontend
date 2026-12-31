"use client";

import { useQuery } from "@tanstack/react-query";
import { catalogueApi } from "../api/catalogue.api";
import { catalogueQueryKeys } from "../api/catalogue.query-keys";
import type { ServiceListParams } from "../types";

export function useGetCatalogueServices(
  params?: ServiceListParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: catalogueQueryKeys.serviceList(params),
    queryFn: () => catalogueApi.services(params),
    enabled: options?.enabled ?? true,
  });
}
