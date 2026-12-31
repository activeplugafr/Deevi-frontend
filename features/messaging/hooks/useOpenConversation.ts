"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";
import type { OpenConversationInput } from "../types";

/** Opens (or returns the existing) conversation between a customer and an artisan. */
export function useOpenConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: OpenConversationInput) => messagesApi.open(input),
    onSuccess: (conversation) => {
      queryClient.invalidateQueries({ queryKey: messagesQueryKeys.listRoot() });
      if (conversation?.id) {
        queryClient.invalidateQueries({
          queryKey: messagesQueryKeys.detail(conversation.id),
        });
      }
      // Opening a conversation can create an unread message for the artisan.
      queryClient.invalidateQueries({
        queryKey: messagesQueryKeys.unreadCount(),
      });
    },
  });
}
