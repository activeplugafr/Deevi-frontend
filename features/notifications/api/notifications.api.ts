import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type { Notification, NotificationListParams } from "../types";

export const notificationsApi = {
  list: (params?: NotificationListParams) =>
    http.get<Paginated<Notification>>("/notifications", params),

  unreadCount: () => http.get<{ count?: number; unread?: number }>("/notifications/unread-count"),

  markRead: (id: string) => http.patch<void>(`/notifications/${id}/read`),

  markAllRead: () => http.patch<void>("/notifications/read-all"),

  archive: (id: string) => http.del<void>(`/notifications/${id}`),
};
