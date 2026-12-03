"use client";

import { useQuery } from "@tanstack/react-query";
import { catalogueApi } from "../api/catalogue.api";
import { catalogueQueryKeys } from "../api/catalogue.query-keys";

export function useGetCatalogueCategory(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: catalogueQueryKeys.category(idOrSlug ?? ""),
    queryFn: () => catalogueApi.category(idOrSlug as string),
    enabled: Boolean(idOrSlug),
  });
}
