"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/admin.api";
import { adminQueryKeys } from "../api/admin.query-keys";
import { artisansQueryKeys } from "@/features/artisans/api/artisans.query-keys";
import type { ReviewApplicationInput } from "../types";

export function useReviewVerificationApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReviewApplicationInput }) =>
      adminApi.reviewApplication(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: adminQueryKeys.verificationRoot(),
        }),
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.usersRoot() }),
        // A decision flips the artisan's own verification status.
        queryClient.invalidateQueries({ queryKey: artisansQueryKeys.all }),
      ]);
    },
  });
}
