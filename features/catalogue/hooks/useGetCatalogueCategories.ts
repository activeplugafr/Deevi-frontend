"use client";

import { useQuery } from "@tanstack/react-query";
import { catalogueApi } from "../api/catalogue.api";
import { catalogueQueryKeys } from "../api/catalogue.query-keys";
import type { CategoryListParams } from "../types";

export function useGetCatalogueCategories(params?: CategoryListParams) {
  return useQuery({
    queryKey: catalogueQueryKeys.categoryList(params),
    queryFn: () => catalogueApi.categories(params),
  });
}
