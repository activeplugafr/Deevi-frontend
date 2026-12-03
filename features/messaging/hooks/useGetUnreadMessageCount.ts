"use client";

import { useQuery } from "@tanstack/react-query";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";

/** Total unread messages for the nav badge. Degrades to 0 on any error. */
export function useGetUnreadMessageCount(): number {
  const { data } = useQuery({
    queryKey: messagesQueryKeys.unreadCount(),
    queryFn: async () => {
      try {
        return await messagesApi.unreadCount();
      } catch {
        return { count: 0 };
      }
    },
  });
  return data?.count ?? data?.unread ?? data?.total ?? 0;
}
