import type { CustomerArtisanListParams } from "../types";

export const customersQueryKeys = {
  all: ["customers"] as const,

  me: () => [...customersQueryKeys.all, "me"] as const,

  locations: () => [...customersQueryKeys.all, "locations"] as const,

  artisanLists: () => [...customersQueryKeys.all, "artisans"] as const,

  artisanList: (params?: CustomerArtisanListParams) =>
    [...customersQueryKeys.artisanLists(), params ?? {}] as const,

  saved: () => [...customersQueryKeys.all, "saved"] as const,

  savedStatus: (artisanId: string) =>
    [...customersQueryKeys.all, "saved-status", artisanId] as const,
};
