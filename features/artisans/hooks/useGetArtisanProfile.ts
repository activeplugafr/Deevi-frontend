"use client";

import { useQuery } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

/** The signed-in artisan's own profile (`GET /artisans/me`). */
export function useGetArtisanProfile() {
  return useQuery({
    queryKey: artisansQueryKeys.me(),
    queryFn: () => artisansApi.me(),
  });
}
