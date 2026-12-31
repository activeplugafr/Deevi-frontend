"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { notificationsApi } from "../api/notifications.api";
import { notificationsQueryKeys } from "../api/notifications.query-keys";
import type { NotificationListParams } from "../types";

export function useGetNotifications(
  filters?: Omit<NotificationListParams, "page">,
) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: NotificationListParams = { ...filters, page };

  const query = useQuery({
    queryKey: notificationsQueryKeys.list(params),
    queryFn: () => notificationsApi.list(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
