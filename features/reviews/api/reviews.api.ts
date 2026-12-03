import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type {
  CreateReviewInput,
  Review,
  ReviewEligibility,
  ReviewSummary,
} from "../types";

export const reviewsApi = {
  create: (input: CreateReviewInput) => http.post<Review>("/reviews", input),

  eligibility: (jobId: string) =>
    http.get<ReviewEligibility>(`/reviews/eligibility/${jobId}`),

  mine: (params?: { page?: number; limit?: number }) =>
    http.get<Paginated<Review>>("/reviews/mine", params),

  forArtisan: (artisanId: string, params?: { page?: number; limit?: number; rating?: number }) =>
    http.get<Paginated<Review>>(`/reviews/artisans/${artisanId}`, params),

  summary: (artisanId: string) =>
    http.get<ReviewSummary>(`/reviews/artisans/${artisanId}/summary`),
};
