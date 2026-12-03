import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type {
  CreateDisputeInput,
  CreateReportInput,
  Dispute,
  Report,
} from "../types";

export const reportsApi = {
  create: (input: CreateReportInput) => http.post<Report>("/reports", input),

  mine: (params?: { page?: number; limit?: number; status?: string }) =>
    http.get<Paginated<Report>>("/reports/mine", params),

  get: (id: string) => http.get<Report>(`/reports/${id}`),

  createDispute: (input: CreateDisputeInput) => http.post<Dispute>("/disputes", input),

  disputes: (params?: { page?: number; limit?: number }) =>
    http.get<Paginated<Dispute>>("/disputes/mine", params),

  dispute: (id: string) => http.get<Dispute>(`/disputes/${id}`),
};
