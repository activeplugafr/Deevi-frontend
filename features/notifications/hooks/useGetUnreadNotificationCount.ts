"use client";

import { useQuery } from "@tanstack/react-query";
import { notificationsApi } from "../api/notifications.api";
import { notificationsQueryKeys } from "../api/notifications.query-keys";

/** Unread notification count for the bell. Degrades to 0 on any error. */
export function useGetUnreadNotificationCount(): number {
  const { data } = useQuery({
    queryKey: notificationsQueryKeys.unreadCount(),
    queryFn: async () => {
      try {
        return await notificationsApi.unreadCount();
      } catch {
        return { count: 0 };
      }
    },
  });
  return data?.count ?? data?.unread ?? 0;
}
