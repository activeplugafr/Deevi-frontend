import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type { Service, ServiceCategory } from "@/features/catalogue/types";
import type { Dispute, Report } from "@/features/reports/types";
import type { Review } from "@/features/reviews/types";
import type {
  AdminDisputeListParams,
  AdminJobListParams,
  AdminMetrics,
  AdminReportListParams,
  AdminUser,
  AdminUserListParams,
  ReviewApplicationInput,
  VerificationQueueParams,
} from "../types";

type GenericParams = Record<string, unknown>;

export const adminApi = {
  metrics: () => http.get<AdminMetrics>("/admin/metrics"),

  growth: (days: number) => http.get<unknown>("/admin/metrics/growth", { days }),

  users: (params?: AdminUserListParams) =>
    http.get<Paginated<AdminUser>>("/admin/users", params),

  user: (id: string) => http.get<AdminUser>(`/admin/users/${id}`),

  suspendUser: (id: string, reason?: string) =>
    http.post<unknown>(`/admin/users/${id}/suspend`, { reason }),

  reinstateUser: (id: string) => http.post<unknown>(`/admin/users/${id}/reinstate`),

  artisans: (params?: GenericParams) =>
    http.get<Paginated<AdminUser>>("/admin/artisans", params),

  verificationQueue: (params?: VerificationQueueParams) =>
    http.get<Paginated<Record<string, unknown>>>("/admin/artisan-applications", params),

  verificationPacket: (id: string) =>
    http.get<Record<string, unknown>>(`/admin/artisan-applications/${id}`),

  documentUrl: (id: string) =>
    http.get<{ url: string }>(`/admin/verification-documents/${id}/url`),

  reviewApplication: (id: string, input: ReviewApplicationInput) =>
    http.post<unknown>(`/admin/artisan-applications/${id}/review`, input),

  suspendArtisan: (id: string, reason?: string) =>
    http.post<unknown>(`/admin/artisans/${id}/suspend`, { reason }),

  jobs: (params?: AdminJobListParams) =>
    http.get<Paginated<Record<string, unknown>>>("/admin/jobs", params),

  job: (id: string) => http.get<Record<string, unknown>>(`/admin/jobs/${id}`),

  reports: (params?: AdminReportListParams) =>
    http.get<Paginated<Report>>("/admin/reports", params),

  report: (id: string) => http.get<Record<string, unknown>>(`/admin/reports/${id}`),

  updateReport: (id: string, input: Record<string, unknown>) =>
    http.patch<Report>(`/admin/reports/${id}`, input),

  reviews: (params?: GenericParams) =>
    http.get<Paginated<Review>>("/admin/reviews", params),

  hideReview: (id: string, reason?: string) =>
    http.post<unknown>(`/admin/reviews/${id}/hide`, { reason }),

  restoreReview: (id: string) => http.post<unknown>(`/admin/reviews/${id}/restore`),

  disputes: (params?: AdminDisputeListParams) =>
    http.get<Paginated<Dispute>>("/admin/disputes", params),

  auditLogs: (params?: GenericParams) =>
    http.get<Paginated<Record<string, unknown>>>("/admin/audit-logs", params),

  // Catalogue management
  catCategories: (params?: GenericParams) =>
    http.get<Paginated<ServiceCategory>>("/admin/catalogue/categories", {
      limit: 100,
      ...params,
    }),

  createCategory: (input: GenericParams) =>
    http.post<ServiceCategory>("/admin/catalogue/categories", input),

  updateCategory: (id: string, input: GenericParams) =>
    http.patch<ServiceCategory>(`/admin/catalogue/categories/${id}`, input),

  retireCategory: (id: string) => http.del<void>(`/admin/catalogue/categories/${id}`),

  catServices: (params?: GenericParams) =>
    http.get<Paginated<Service>>("/admin/catalogue/services", { limit: 100, ...params }),

  createService: (input: GenericParams) =>
    http.post<Service>("/admin/catalogue/services", input),

  updateService: (id: string, input: GenericParams) =>
    http.patch<Service>(`/admin/catalogue/services/${id}`, input),

  retireService: (id: string) => http.del<void>(`/admin/catalogue/services/${id}`),
};
