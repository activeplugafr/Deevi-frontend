"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";
import type { Message } from "../types";

const PAGE_SIZE = 30;

/**
 * One conversation's history, newest page first. Older pages are pulled in on
 * demand with `fetchNextPage` ("Load earlier messages"), so the flattened,
 * oldest-at-top list is `pages.flatMap(p => p.items).reverse()`.
 */
export function useGetConversationMessages(id: string) {
  return useInfiniteQuery({
    queryKey: messagesQueryKeys.thread(id),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      messagesApi.messages(id, { limit: PAGE_SIZE, before: pageParam }),
    getNextPageParam: (lastPage) => {
      if (!lastPage.meta.hasNextPage) return undefined;
      // Pages come back newest-first, so the last row is the oldest on the page.
      const oldest = lastPage.items[lastPage.items.length - 1];
      return oldest?.created_at ?? undefined;
    },
    enabled: Boolean(id),
  });
}

/** Flattened, oldest-at-top message list for a thread. */
export function flattenMessages(pages: { items: Message[] }[] | undefined): Message[] {
  if (!pages) return [];
  return pages.flatMap((page) => page.items).reverse();
}
