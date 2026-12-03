"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";

export function useMarkConversationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => messagesApi.markRead(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: messagesQueryKeys.listRoot() });
      queryClient.invalidateQueries({ queryKey: messagesQueryKeys.detail(id) });
      queryClient.invalidateQueries({
        queryKey: messagesQueryKeys.unreadCount(),
      });
    },
  });
}
