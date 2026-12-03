"use client";

import { useQuery } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

/** Public artisan profile as a customer (or the artisan previewing) would see it. */
export function useGetArtisanPublicProfile(artisanId: string | undefined) {
  return useQuery({
    queryKey: artisansQueryKeys.publicProfile(artisanId ?? ""),
    queryFn: () => artisansApi.publicProfile(artisanId as string),
    enabled: Boolean(artisanId),
  });
}
