"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";
import type { SetArtisanServicesInput } from "../types";

export function useSetArtisanServices() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SetArtisanServicesInput["services"]) =>
      artisansApi.setServices(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all });
    },
  });
}
