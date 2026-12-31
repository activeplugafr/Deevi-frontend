import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type { Engagement } from "@/features/jobs/types";
import type {
  Application,
  ApplicationListParams,
  CreateApplicationInput,
} from "../types";

export const applicationsApi = {
  apply: (input: CreateApplicationInput) =>
    http.post<Application>("/applications", input),

  mine: (params?: ApplicationListParams) =>
    http.get<Paginated<Application>>("/applications/mine", params),

  get: (id: string) => http.get<Application>(`/applications/${id}`),

  update: (id: string, input: Record<string, unknown>) =>
    http.patch<Application>(`/applications/${id}`, input),

  withdraw: (id: string) => http.post<Application>(`/applications/${id}/withdraw`),

  shortlist: (id: string) => http.post<Application>(`/applications/${id}/shortlist`),

  reject: (id: string, reason?: string) =>
    http.post<Application>(`/applications/${id}/reject`, { reason }),

  select: (id: string, agreedPrice?: number) =>
    http.post<{ engagement?: Engagement }>(`/applications/${id}/select`, {
      agreedPrice,
    }),

  forJob: (jobPostId: string, params?: ApplicationListParams) =>
    http.get<Paginated<Application>>(`/jobs/${jobPostId}/applications`, params),
};
