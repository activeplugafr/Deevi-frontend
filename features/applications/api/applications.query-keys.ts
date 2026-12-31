import type { ApplicationListParams } from "../types";

export const applicationsQueryKeys = {
  all: ["applications"] as const,

  myApplicationsRoot: () => [...applicationsQueryKeys.all, "mine"] as const,

  myApplications: (params?: ApplicationListParams) =>
    [...applicationsQueryKeys.myApplicationsRoot(), params ?? {}] as const,

  forJobRoot: (jobPostId: string) =>
    [...applicationsQueryKeys.all, "job", jobPostId] as const,

  forJob: (jobPostId: string, params?: ApplicationListParams) =>
    [...applicationsQueryKeys.forJobRoot(jobPostId), params ?? {}] as const,

  detail: (id: string) => [...applicationsQueryKeys.all, "detail", id] as const,
};
