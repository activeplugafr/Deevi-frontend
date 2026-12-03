"use client";

import { useMutation } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import type { DeactivateAccountInput } from "../types";

export function useDeactivateMyAccount() {
  return useMutation({
    mutationFn: (input?: DeactivateAccountInput) => usersApi.deactivate(input),
  });
}
