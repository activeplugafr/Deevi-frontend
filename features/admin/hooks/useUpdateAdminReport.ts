"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

export function useUpdateAdminReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Record<string, unknown> }) =>
      adminApi.updateReport(id, input),
    onSuccess: async (_report, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.reportsRoot() }),
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.report(id) }),
      ]);
    },
  });
}
