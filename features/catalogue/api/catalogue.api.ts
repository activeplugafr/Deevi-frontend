import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type {
  CatalogueTreeCategory,
  CategoryListParams,
  Service,
  ServiceCategory,
  ServiceListParams,
  SubService,
} from "../types";

/** Public catalogue browsing (no bearer token required). */
export const catalogueApi = {
  tree: () => http.publicGet<CatalogueTreeCategory[]>("/catalogue/tree"),

  categories: (params?: CategoryListParams) =>
    http.publicGet<Paginated<ServiceCategory>>("/catalogue/categories", {
      limit: 100,
      ...params,
    }),

  category: (idOrSlug: string) =>
    http.publicGet<ServiceCategory>(`/catalogue/categories/${idOrSlug}`),

  services: (params?: ServiceListParams) =>
    http.publicGet<Paginated<Service>>("/catalogue/services", {
      limit: 100,
      ...params,
    }),

  service: (idOrSlug: string) =>
    http.publicGet<Service & { sub_services?: SubService[] }>(
      `/catalogue/services/${idOrSlug}`,
    ),

  subServices: (serviceId: string) =>
    http.publicGet<SubService[]>(`/catalogue/services/${serviceId}/sub-services`),
};
