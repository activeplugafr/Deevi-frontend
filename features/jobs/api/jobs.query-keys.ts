import type { FeedJobsParams, JobListParams } from "../types";

export const jobsQueryKeys = {
  all: ["jobs"] as const,

  myJobsRoot: () => [...jobsQueryKeys.all, "mine"] as const,

  myJobs: (params?: JobListParams) =>
    [...jobsQueryKeys.myJobsRoot(), params ?? {}] as const,

  engagementsRoot: () => [...jobsQueryKeys.all, "engagements"] as const,

  engagements: (params?: JobListParams) =>
    [...jobsQueryKeys.engagementsRoot(), params ?? {}] as const,

  detail: (id: string) => [...jobsQueryKeys.all, "detail", id] as const,

  history: (id: string) => [...jobsQueryKeys.all, "history", id] as const,

  feedRoot: () => [...jobsQueryKeys.all, "feed"] as const,

  feed: (params?: FeedJobsParams) =>
    [...jobsQueryKeys.feedRoot(), params ?? {}] as const,
};
