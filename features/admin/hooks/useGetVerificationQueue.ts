"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import type { VerificationQueueParams } from "../types";

export function useGetVerificationQueue(
  filters?: Omit<VerificationQueueParams, "page">,
) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: VerificationQueueParams = { ...filters, page };

  const query = useQuery({
    queryKey: adminQueryKeys.verificationQueue(params),
    queryFn: () => adminApi.verificationQueue(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
