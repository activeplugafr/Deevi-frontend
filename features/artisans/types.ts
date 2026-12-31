import type { DocumentType, VerificationStatus } from "@/lib/types";

/** Artisan profile, services, areas, portfolio and verification types. */

export interface PublicArtisan {
  id?: string;
  artisan_id?: string;
  user_id?: string;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  headline?: string | null;
  business_name?: string | null;
  bio?: string | null;
  years_of_experience?: number;
  rating_average?: number;
  rating_count?: number;
  jobs_completed_count?: number;
  availability_status?: string;
  verification_status?: VerificationStatus;
  base_city?: string | null;
  base_state?: string | null;
  distance_km?: number | null;
  services?: ArtisanService[];
  service_areas?: ServiceArea[];
  portfolio?: PortfolioItem[];
  [key: string]: unknown;
}

export interface ArtisanService {
  id?: string;
  service_id: string;
  service_name?: string;
  name?: string;
  services?: {
    category_id: string;
    id: string;
    name: string;
    slug: string;
  };
  sub_service_id?: string | null;
  price_min?: number | null;
  price_max?: number | null;
  price_unit?: string | null;
  years_experience?: number | null;
}

export interface ServiceArea {
  id?: string;
  label?: string | null;
  neighbourhood?: string | null;
  city: string;
  state?: string | null;
  radius_km?: number | null;
}

export interface PortfolioItem {
  id: string;
  storage_path?: string;
  url?: string | null;
  title?: string | null;
  description?: string | null;
  media_type?: "IMAGE" | "VIDEO";
  sort_order?: number;
}

export interface VerificationDocument {
  id: string;
  document_type: DocumentType;
  original_filename?: string | null;
  status?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface ArtisanApplicationStatus {
  status: VerificationStatus | string;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  rejection_reason?: string | null;
  note?: string | null;
  [key: string]: unknown;
}

export interface SetArtisanServicesInput {
  services: Partial<ArtisanService & { serviceId: string }>[];
}

export interface SetArtisanServiceAreasInput {
  areas: Partial<ServiceArea>[];
}

export interface SetArtisanAvailabilityInput {
  slots: { dayOfWeek: number; startTime: string; endTime: string }[];
}

export interface AddVerificationDocumentInput {
  documentType: DocumentType;
  storagePath: string;
  originalFilename?: string;
  mimeType?: string;
  sizeBytes?: number;
}
