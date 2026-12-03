import { http } from "@/lib/api/client";
import type { AuthUser } from "@/lib/types";
import type { DeactivateAccountInput, UpdateMyProfileInput } from "../types";

export const usersApi = {
  me: () => http.get<AuthUser>("/users/me"),

  update: (input: UpdateMyProfileInput) => http.patch<AuthUser>("/users/me", input),

  deactivate: (input?: DeactivateAccountInput) =>
    http.del<void>("/users/me", input),
};
