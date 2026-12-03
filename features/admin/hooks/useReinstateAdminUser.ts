"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";

export function useReinstateAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminApi.reinstateUser(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.usersRoot() });
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.user(id) });
    },
  });
}
