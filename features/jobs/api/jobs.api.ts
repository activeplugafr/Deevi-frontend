import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type {
  CreateJobInput,
  Engagement,
  JobDetail,
  JobHistoryEntry,
  JobListParams,
  JobSummary,
} from "../types";

export const jobsApi = {
  create: (input: CreateJobInput) => http.post<JobDetail>("/jobs", input),

  mine: (params?: JobListParams) =>
    http.get<Paginated<JobSummary>>("/jobs/mine", params),

  engagements: (params?: JobListParams) =>
    http.get<Paginated<JobSummary>>("/jobs/engagements", params),

  get: (id: string) => http.get<JobDetail>(`/jobs/${id}`),

  update: (id: string, input: Record<string, unknown>) =>
    http.patch<JobDetail>(`/jobs/${id}`, input),

  history: (id: string) => http.get<JobHistoryEntry[]>(`/jobs/${id}/history`),

  setLocation: (id: string, input: Record<string, unknown>) =>
    http.patch<JobDetail>(`/jobs/${id}/location`, input),

  publish: (id: string) => http.post<JobDetail>(`/jobs/${id}/publish`),

  cancel: (id: string, reason: string) =>
    http.post<JobDetail>(`/jobs/${id}/cancel`, { reason }),

  removeMedia: (id: string, mediaId: string) =>
    http.del<void>(`/jobs/${id}/media/${mediaId}`),

  // Engagement lifecycle (artisan/customer).
  accept: (id: string) => http.post<Engagement>(`/engagements/${id}/accept`),

  decline: (id: string, reason?: string) =>
    http.post<Engagement>(`/engagements/${id}/decline`, { reason }),

  start: (id: string) => http.post<Engagement>(`/engagements/${id}/start`),

  artisanComplete: (id: string) =>
    http.post<Engagement>(`/engagements/${id}/artisan-complete`),

  complete: (id: string) => http.post<Engagement>(`/engagements/${id}/complete`),
};
