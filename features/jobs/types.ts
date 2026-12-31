import type { BudgetType, JobStatus, LocationSource, Urgency } from "@/lib/types";

/**
 * Job, engagement and feed types — derived from the Deevi backend OpenAPI
 * contract. Shared primitives (enums, pagination) live in `@/lib/types`.
 */

export interface JobSummary {
  id: string;
  title: string;
  description: string;
  status: JobStatus;
  urgency: Urgency;
  service_id: string;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  neighbourhood: string | null;
  city: string | null;
  applications_count: number;
  published_at: string | null;
  created_at: string;
}

/** Full job record — swagger left this opaque; shape confirmed against live API,
 *  so treat unknown extras as optional. */
export interface JobDetail extends JobSummary {
  service_name?: string;
  sub_service_id?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  budget_type?: BudgetType;
  preferred_start_at?: string | null;
  preferred_end_at?: string | null;
  preferred_time_notes?: string | null;
  is_flexible_timing?: boolean;
  additional_notes?: string | null;
  address_line?: string | null;
  state?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  location_notes?: string | null;
  payment_mode?: string;
  expires_at?: string | null;
  customer_id?: string;
  media?: JobMedia[];
  engagement?: Engagement | null;
  [key: string]: unknown;
}

export interface JobMedia {
  id: string;
  storage_path?: string;
  url?: string | null;
  media_type?: "IMAGE" | "VIDEO";
  sort_order?: number;
}

export interface ServiceLocationInput {
  savedLocationId?: string;
  addressLine?: string;
  neighbourhood?: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  locationNotes?: string;
  source?: LocationSource;
}

export interface CreateJobInput {
  title: string;
  description: string;
  serviceId: string;
  subServiceId?: string;
  location: ServiceLocationInput;
  urgency?: Urgency;
  budgetMin?: number;
  budgetMax?: number;
  budgetType?: BudgetType;
  preferredStartAt?: string;
  preferredEndAt?: string;
  preferredTimeNotes?: string;
  isFlexibleTiming?: boolean;
  additionalNotes?: string;
  media?: {
    storagePath: string;
    mediaType?: "IMAGE" | "VIDEO";
    mimeType?: string;
    sortOrder?: number;
  }[];
  publish?: boolean;
  expiresInDays?: number;
  transport_fare?: number;
  shareWithSavedArtisans?: boolean;
}

export interface JobHistoryEntry {
  id?: string;
  from_status?: string | null;
  to_status?: string;
  status?: string;
  note?: string | null;
  created_at?: string;
  actor_role?: string | null;
  [key: string]: unknown;
}

/** Engagement (the accepted job an artisan is working on). Opaque in swagger. */
export interface Engagement {
  id: string;
  job_post_id?: string;
  status?: JobStatus | string;
  agreed_price?: number | null;
  currency?: string;
  title?: string;
  artisan_id?: string;
  customer_id?: string;
  [key: string]: unknown;
}

export interface FeedJob {
  id: string;
  title: string;
  description: string;
  status: string;
  urgency: Urgency;
  service_id: string;
  service_name: string;
  sub_service_id: string | null;
  category_id: string | null;
  category_name: string | null;
  budget_min: number | null;
  budget_max: number | null;
  budget_type: string;
  currency: string;
  preferred_start_at: string | null;
  preferred_time_notes: string | null;
  neighbourhood: string | null;
  city: string | null;
  state: string | null;
  latitude_approx: number | null;
  longitude_approx: number | null;
  distance_km: number | null;
  applications_count: number;
  media_count: number;
  media?: JobMedia[];
  published_at: string | null;
  expires_at: string | null;
  relevance_score: number;
}

// Query-param shapes are type aliases (not interfaces) so they stay assignable
// to the HTTP client's `Record<string, unknown>` query bag.
export type JobListParams = {
  page?: number;
  limit?: number;
  status?: JobStatus;
  bucket?: string;
  serviceId?: string;
  q?: string;
};

export type FeedJobsParams = {
  page?: number;
  limit?: number;
  city?: string;
  serviceIds?: string[];
  urgency?: Urgency;
  minBudget?: number;
  maxDistanceKm?: number;
  q?: string;
};
