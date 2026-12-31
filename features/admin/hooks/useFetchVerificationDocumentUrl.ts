"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

/**
 * Imperatively resolves a short-lived signed URL for one verification document
 * (fetched when the reviewer opens it, not rendered), through the query cache so
 * reopening the same document doesn't hit the backend twice.
 */
export function useFetchVerificationDocumentUrl() {
  const queryClient = useQueryClient();

  return useCallback(
    (id: string) =>
      queryClient.fetchQuery({
        queryKey: adminQueryKeys.verificationDocumentUrl(id),
        queryFn: () => adminApi.documentUrl(id),
        staleTime: 60 * 1000,
      }),
    [queryClient],
  );
}
