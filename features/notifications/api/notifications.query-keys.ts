import type { NotificationListParams } from "../types";

export const notificationsQueryKeys = {
  all: ["notifications"] as const,

  listRoot: () => [...notificationsQueryKeys.all, "list"] as const,

  list: (params?: NotificationListParams) =>
    [...notificationsQueryKeys.listRoot(), params ?? {}] as const,

  unreadCount: () => [...notificationsQueryKeys.all, "unread-count"] as const,
};
