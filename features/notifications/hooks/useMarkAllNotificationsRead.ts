"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import { notificationsQueryKeys } from "../api/notifications.query-keys";

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: notificationsQueryKeys.listRoot() }),
        queryClient.invalidateQueries({
          queryKey: notificationsQueryKeys.unreadCount(),
        }),
      ]);
    },
  });
}
