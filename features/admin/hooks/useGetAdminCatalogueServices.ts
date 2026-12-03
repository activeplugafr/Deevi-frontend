"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

/** Catalogue services incl. retired ones, for the ops catalogue editor. */
export function useGetAdminCatalogueServices() {
  const params = { includeInactive: true };

  return useQuery({
    queryKey: adminQueryKeys.catalogueServices(params),
    queryFn: () => adminApi.catServices(params),
  });
}
