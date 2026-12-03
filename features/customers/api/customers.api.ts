import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type {
  CreateLocationInput,
  CustomerArtisanListParams,
  CustomerProfile,
  Location,
  UpdateCustomerProfileInput,
} from "../types";

export const customersApi = {
  me: () => http.get<CustomerProfile>("/customers/me"),

  update: (input: UpdateCustomerProfileInput) =>
    http.patch<CustomerProfile>("/customers/me", input),

  locations: () => http.get<Location[]>("/customers/me/locations"),

  createLocation: (input: CreateLocationInput) =>
    http.post<Location>("/customers/me/locations", input),

  updateLocation: (id: string, input: CreateLocationInput) =>
    http.patch<Location>(`/customers/me/locations/${id}`, input),

  removeLocation: (id: string) => http.del<void>(`/customers/me/locations/${id}`),

  artisans: (params?: CustomerArtisanListParams) =>
    http.get<Paginated<unknown>>("/customers/artisans", params),

  savedArtisans: () => http.get<unknown>("/customers/saved"),

  artisanSavedStatus: (artisanId: string) =>
    http.get<unknown>(`/customers/${artisanId}/saved-status`),

  saveArtisan: (artisanId: string) =>
    http.post<unknown>(`/customers/saved/${artisanId}`, artisanId),

  removeSavedArtisan: (artisanId: string) =>
    http.del<void>(`/customers/saved/${artisanId}`),
};
