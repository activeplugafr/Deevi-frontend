import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type { FeedJob, FeedJobsParams } from "../types";

/** The artisan-side browse feed of published jobs. */
export const feedApi = {
  jobs: (params?: FeedJobsParams) =>
    http.get<Paginated<FeedJob>>("/feed/jobs", params),

  explain: () => http.get<unknown>("/feed/explain"),
};
