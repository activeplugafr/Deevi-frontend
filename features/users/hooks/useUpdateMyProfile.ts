"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import { usersQueryKeys } from "../api/users.query-keys";
import type { UpdateMyProfileInput } from "../types";

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateMyProfileInput) => usersApi.update(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.me() });
    },
  });
}
