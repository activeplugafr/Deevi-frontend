"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePage } from "@/lib/hooks";
import { feedApi } from "../api/feed.api";
import { jobsQueryKeys } from "../api/jobs.query-keys";
import type { FeedJobsParams } from "../types";

/** The artisan browse feed. `page` resets whenever the filters change. */
export function useGetJobFeed(filters?: Omit<FeedJobsParams, "page">) {
  const filterKey = JSON.stringify(filters ?? {});
  const [page, setPage] = usePage(filterKey);

  const params: FeedJobsParams = { ...filters, page };

  const query = useQuery({
    queryKey: jobsQueryKeys.feed(params),
    queryFn: () => feedApi.jobs(params),
    placeholderData: keepPreviousData,
  });

  return { ...query, page, setPage };
}
