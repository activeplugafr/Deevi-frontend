import type { CategoryListParams, ServiceListParams } from "../types";

export const catalogueQueryKeys = {
  all: ["catalogue"] as const,

  tree: () => [...catalogueQueryKeys.all, "tree"] as const,

  categoryList: (params?: CategoryListParams) =>
    [...catalogueQueryKeys.all, "categories", params ?? {}] as const,

  category: (idOrSlug: string) =>
    [...catalogueQueryKeys.all, "category", idOrSlug] as const,

  serviceList: (params?: ServiceListParams) =>
    [...catalogueQueryKeys.all, "services", params ?? {}] as const,

  service: (idOrSlug: string) =>
    [...catalogueQueryKeys.all, "service", idOrSlug] as const,

  subServices: (serviceId: string) =>
    [...catalogueQueryKeys.all, "sub-services", serviceId] as const,
};
