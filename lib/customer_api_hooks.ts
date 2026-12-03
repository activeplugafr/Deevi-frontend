"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

// Adjust this path to wherever customersApi lives
import { customersApi } from "./api";

type UpdateProfileInput = Parameters<typeof customersApi.update>[0];
type CreateLocationInput = Parameters<typeof customersApi.createLocation>[0];
type UpdateLocationInput = Parameters<typeof customersApi.updateLocation>[1];
type ArtisanListParams = Parameters<typeof customersApi.artisans>[0];

/* ------------------------------ Query keys ------------------------------ */

export const customerKeys = {
  all: ["customers"] as const,
  me: () => [...customerKeys.all, "me"] as const,
  locations: () => [...customerKeys.all, "locations"] as const,
  artisans: () => [...customerKeys.all, "artisans"] as const,
  artisanList: (params?: ArtisanListParams) =>
    [...customerKeys.artisans(), params ?? {}] as const,
  saved: () => [...customerKeys.all, "saved"] as const,
  savedStatus: (artisanId: string) =>
    [...customerKeys.all, "saved-status", artisanId] as const,
};

/* -------------------------------- Queries ------------------------------- */

export function useCustomerProfile() {
  return useQuery({
    queryKey: customerKeys.me(),
    queryFn: () => customersApi.me(),
  });
}

export function useCustomerLocations() {
  return useQuery({
    queryKey: customerKeys.locations(),
    queryFn: () => customersApi.locations(),
  });
}

export function useCustomerArtisans(params?: ArtisanListParams) {
  return useQuery({
    queryKey: customerKeys.artisanList(params),
    queryFn: () => customersApi.artisans(params),
    // keeps the current page on screen while the next one loads
    placeholderData: keepPreviousData,
  });
}

export function useSavedArtisans() {
  return useQuery({
    queryKey: customerKeys.saved(),
    queryFn: () => customersApi.savedArtisans(),
  });
}

export function useArtisanSavedStatus(artisanId: string | undefined) {
  return useQuery({
    queryKey: customerKeys.savedStatus(artisanId ?? ""),
    queryFn: () => customersApi.artisanSavedStatus(artisanId!),
    enabled: Boolean(artisanId),
  });
}

/* ------------------------------- Mutations ------------------------------ */

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => customersApi.update(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerKeys.me() }),
  });
}

// Location changes can also affect the profile's defaultLocationId
function useInvalidateLocations() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: customerKeys.locations() }),
      queryClient.invalidateQueries({ queryKey: customerKeys.me() }),
    ]);
}

export function useCreateCustomerLocation() {
  const invalidate = useInvalidateLocations();

  return useMutation({
    mutationFn: (input: CreateLocationInput) =>
      customersApi.createLocation(input),
    onSuccess: invalidate,
  });
}

export function useUpdateCustomerLocation() {
  const invalidate = useInvalidateLocations();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLocationInput }) =>
      customersApi.updateLocation(id, input),
    onSuccess: invalidate,
  });
}

export function useRemoveCustomerLocation() {
  const invalidate = useInvalidateLocations();

  return useMutation({
    mutationFn: (id: string) => customersApi.removeLocation(id),
    onSuccess: invalidate,
  });
}

// Saving or unsaving changes the saved list, that artisan's status,
// and possibly any "isSaved" flag on the artisan list
function useInvalidateSaved() {
  const queryClient = useQueryClient();

  return (artisanId: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: customerKeys.saved() }),
      queryClient.invalidateQueries({
        queryKey: customerKeys.savedStatus(artisanId),
      }),
      queryClient.invalidateQueries({ queryKey: customerKeys.artisans() }),
    ]);
}

export function useSaveArtisan() {
  const invalidate = useInvalidateSaved();

  return useMutation({
    mutationFn: (artisanId: string) => customersApi.saveArtisan(artisanId),
    onSuccess: (_data, artisanId) => invalidate(artisanId),
  });
}

export function useRemoveSavedArtisan() {
  const invalidate = useInvalidateSaved();

  return useMutation({
    mutationFn: (artisanId: string) =>
      customersApi.removeSavedArtisan(artisanId),
    onSuccess: (_data, artisanId) => invalidate(artisanId),
  });
}