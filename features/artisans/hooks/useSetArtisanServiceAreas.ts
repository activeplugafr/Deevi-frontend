"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { artisansApi } from "../api/artisans.api";
import { artisansQueryKeys } from "../api/artisans.query-keys";
import type { SetArtisanServiceAreasInput } from "../types";

export function useSetArtisanServiceAreas() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SetArtisanServiceAreasInput["areas"]) =>
      artisansApi.setServiceAreas(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all });
    },
  });
}
