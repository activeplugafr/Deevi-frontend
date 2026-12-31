"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";
import type { InfiniteData } from "@tanstack/react-query";
import type { Paginated } from "@/lib/types";
import type { Message, SendMessageInput } from "../types";

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SendMessageInput }) =>
      messagesApi.send(id, input),
    onSuccess: (message, { id }) => {
      // Append optimistically-shaped reply so the thread doesn't refetch and
      // drop the older pages already paged in.
      queryClient.setQueryData<InfiniteData<Paginated<Message>>>(
        messagesQueryKeys.thread(id),
        (old) => {
          if (!old?.pages.length) return old;
          const pages = [...old.pages];
          pages[0] = { ...pages[0], items: [message, ...pages[0].items] };
          return { ...old, pages };
        },
      );
      queryClient.invalidateQueries({ queryKey: messagesQueryKeys.listRoot() });
      queryClient.invalidateQueries({ queryKey: messagesQueryKeys.detail(id) });
      queryClient.invalidateQueries({
        queryKey: messagesQueryKeys.unreadCount(),
      });
    },
  });
}
