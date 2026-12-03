"use client";

import { useQuery } from "@tanstack/react-query";
import { catalogueApi } from "../api/catalogue.api";
import { catalogueQueryKeys } from "../api/catalogue.query-keys";

export function useGetCatalogueTree() {
  return useQuery({
    queryKey: catalogueQueryKeys.tree(),
    queryFn: () => catalogueApi.tree(),
  });
}
