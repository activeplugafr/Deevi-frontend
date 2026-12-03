/** Review types — derived from the Deevi backend OpenAPI contract. */

export interface Review {
  id: string;
  job_id: string;
  reviewer_id: string;
  reviewee_id: string;
  direction: string;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer_name?: string | null;
  [key: string]: unknown;
}

export interface ReviewEligibility {
  canReview: boolean;
  reason: string | null;
  existingReviewId: string | null;
}

export interface ReviewSummary {
  average?: number;
  count?: number;
  distribution?: Record<string, number>;
  [key: string]: unknown;
}

export interface CreateReviewInput {
  jobId: string;
  rating: number;
  comment?: string;
}
