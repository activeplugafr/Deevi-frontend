"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

/** Catalogue categories incl. retired ones, for the ops catalogue editor. */
export function useGetAdminCatalogueCategories() {
  const params = { includeInactive: true };

  return useQuery({
    queryKey: adminQueryKeys.catalogueCategories(params),
    queryFn: () => adminApi.catCategories(params),
  });
}
