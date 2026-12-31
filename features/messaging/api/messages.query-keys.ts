import type { ConversationListParams } from "../types";

export const messagesQueryKeys = {
  all: ["conversations"] as const,

  listRoot: () => [...messagesQueryKeys.all, "list"] as const,

  list: (params?: ConversationListParams) =>
    [...messagesQueryKeys.listRoot(), params ?? {}] as const,

  detail: (id: string) => [...messagesQueryKeys.all, "detail", id] as const,

  thread: (id: string) => [...messagesQueryKeys.all, "thread", id] as const,

  unreadCount: () => [...messagesQueryKeys.all, "unread-count"] as const,
};
