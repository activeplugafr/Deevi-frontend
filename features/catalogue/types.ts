import type { CategoryGroup } from "@/lib/types";

/**
 * Catalogue record types — derived from the Deevi backend OpenAPI contract.
 * Shared primitives (enums, pagination, auth) live in `@/lib/types`.
 */

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  group_key: CategoryGroup;
  sort_order: number;
  is_active: boolean;
}

export interface Service {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  typical_price_min: number | null;
  typical_price_max: number | null;
  requires_verification?: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface SubService {
  id: string;
  service_id: string;
  name: string;
  slug: string;
  is_active: boolean;
  sort_order: number;
}

export interface CatalogueTreeCategory extends ServiceCategory {
  services: Service[];
}

export interface CategoryListParams {
  group?: CategoryGroup;
  q?: string;
  page?: number;
  limit?: number;
}

export interface ServiceListParams {
  categoryId?: string;
  group?: CategoryGroup;
  q?: string;
  page?: number;
  limit?: number;
}
