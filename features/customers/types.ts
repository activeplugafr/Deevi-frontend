import type { JobStatus } from "@/lib/types";

/** Customer profile + saved locations. Shared primitives live in `@/lib/types`. */

export interface CustomerProfile {
  id: string;
  user_id: string;
  default_location_id: string | null;
  jobs_posted_count: number;
  jobs_completed_count: number;
  rating_average: number;
  rating_count: number;
  preferred_contact: string;
}

export interface Location {
  id: string;
  label: string;
  address_line: string | null;
  neighbourhood: string | null;
  city: string | null;
  state: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  is_default: boolean;
  created_at: string;
}

export type UpdateCustomerProfileInput = {
  defaultLocationId?: string;
  preferredContact?: "IN_APP" | "PHONE" | "EMAIL";
};

export type CreateLocationInput = Record<string, unknown>;

// Type alias (not an interface) so it stays assignable to the HTTP client's
// `Record<string, unknown>` query bag.
export type CustomerArtisanListParams = {
  page?: number;
  limit?: number;
  verificationStatus?: JobStatus;
  city?: string;
  serviceId?: string;
  q?: string;
};
