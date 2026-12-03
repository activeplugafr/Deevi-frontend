"use client";

import { useQuery } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

/** The signed-in artisan's verification/application record. */
export function useGetArtisanApplicationStatus() {
  return useQuery({
    queryKey: artisansQueryKeys.applicationStatus(),
    queryFn: () => artisansApi.applicationStatus(),
  });
}
