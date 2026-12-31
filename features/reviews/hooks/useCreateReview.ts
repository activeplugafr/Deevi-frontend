"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reviewsApi } from "../api/reviews.api";
import { jobsQueryKeys } from "@/features/jobs/api/jobs.query-keys";
import type { CreateReviewInput } from "../types";

/** Leaving a review closes out the job for both parties. */
export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateReviewInput) => reviewsApi.create(input),
    onSuccess: (review) => {
      queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all });
      if (review?.job_id) {
        queryClient.invalidateQueries({
          queryKey: jobsQueryKeys.detail(review.job_id),
        });
      }
    },
  });
}
