"use client";

import { useQuery } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";

/** Verification documents the signed-in artisan has uploaded. */
export function useGetArtisanDocuments() {
  return useQuery({
    queryKey: artisansQueryKeys.documents(),
    queryFn: () => artisansApi.documents(),
  });
}
