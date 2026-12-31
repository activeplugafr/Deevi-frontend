import type { ApplicationStatus, DurationUnit, PriceType } from "@/lib/types";
import type { PublicArtisan } from "@/features/artisans/types";
import type { JobSummary } from "@/features/jobs/types";

/** Application types — derived from the Deevi backend OpenAPI contract. */

export interface CreateApplicationInput {
  jobPostId: string;
  message: string;
  proposedPrice?: number;
  priceType?: PriceType;
  estimatedDurationValue?: number;
  estimatedDurationUnit?: DurationUnit;
  availabilityNote?: string;
  canStartAt?: string;
  relevantExperience?: string;
  transportFare?: number;
  transportFarePaidBy?: "CUSTOMER" | "ARTISAN" | "INCLUDED";
  relevantExperienceImages?: string[];
}

/** Application — opaque in swagger; fields confirmed against the live API. */
export interface Application {
  id: string;
  job_post_id: string;
  artisan_id?: string;
  status: ApplicationStatus;
  message: string | null;
  proposed_price: number | null;
  price_type: string | null;
  currency?: string;
  estimated_duration_value?: number | null;
  estimated_duration_unit?: string | null;
  availability_note?: string | null;
  can_start_at?: string | null;
  relevant_experience?: string | null;
  created_at: string;
  // Artisan snapshot the backend joins in for the customer's review screen.
  artisan?: PublicArtisan | null;
  job?: JobSummary | null;
  [key: string]: unknown;
}

export type ApplicationListParams = {
  page?: number;
  limit?: number;
  status?: ApplicationStatus;
  sort?: string;
};
