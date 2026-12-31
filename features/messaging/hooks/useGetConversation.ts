"use client";

import { useQuery } from "@tanstack/react-query";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";

export function useGetConversation(id: string) {
  return useQuery({
    queryKey: messagesQueryKeys.detail(id),
    queryFn: () => messagesApi.get(id),
    enabled: Boolean(id),
  });
}
