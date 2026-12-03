"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { messagesApi } from "../api/messages.api";
import { messagesQueryKeys } from "../api/messages.query-keys";
import type { ConversationListParams } from "../types";

/** The signed-in user's conversation list. */
export function useGetConversations(
  filters?: Omit<ConversationListParams, "page">,
) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: ConversationListParams = { ...filters, page };

  const query = useQuery({
    queryKey: messagesQueryKeys.list(params),
    queryFn: () => messagesApi.list(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
