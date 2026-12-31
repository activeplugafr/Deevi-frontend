import type {
  AdminDisputeListParams,
  AdminJobListParams,
  AdminReportListParams,
  AdminUserListParams,
  VerificationQueueParams,
} from "../types";

type GenericParams = Record<string, unknown>;

export const adminQueryKeys = {
  all: ["admin"] as const,

  metrics: () => [...adminQueryKeys.all, "metrics"] as const,

  usersRoot: () => [...adminQueryKeys.all, "users"] as const,

  users: (params?: AdminUserListParams) =>
    [...adminQueryKeys.usersRoot(), params ?? {}] as const,

  user: (id: string) => [...adminQueryKeys.usersRoot(), "detail", id] as const,

  verificationRoot: () =>
    [...adminQueryKeys.all, "verification"] as const,

  verificationQueue: (params?: VerificationQueueParams) =>
    [...adminQueryKeys.verificationRoot(), "queue", params ?? {}] as const,

  verificationPacket: (id: string) =>
    [...adminQueryKeys.verificationRoot(), "packet", id] as const,

  verificationDocumentUrl: (id: string) =>
    [...adminQueryKeys.verificationRoot(), "document-url", id] as const,

  jobsRoot: () => [...adminQueryKeys.all, "jobs"] as const,

  jobs: (params?: AdminJobListParams) =>
    [...adminQueryKeys.jobsRoot(), "list", params ?? {}] as const,

  job: (id: string) => [...adminQueryKeys.jobsRoot(), "detail", id] as const,

  reportsRoot: () => [...adminQueryKeys.all, "reports"] as const,

  reports: (params?: AdminReportListParams) =>
    [...adminQueryKeys.reportsRoot(), "list", params ?? {}] as const,

  report: (id: string) => [...adminQueryKeys.reportsRoot(), "detail", id] as const,

  catalogueRoot: () => [...adminQueryKeys.all, "catalogue"] as const,

  catalogueCategories: (params?: GenericParams) =>
    [...adminQueryKeys.catalogueRoot(), "categories", params ?? {}] as const,

  catalogueServices: (params?: GenericParams) =>
    [...adminQueryKeys.catalogueRoot(), "services", params ?? {}] as const,

  disputes: (params?: AdminDisputeListParams) =>
    [...adminQueryKeys.all, "disputes", params ?? {}] as const,
};
