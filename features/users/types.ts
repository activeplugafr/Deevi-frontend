/** User account types. Shared primitives live in `@/lib/types`. */

export interface UpdateMyProfileInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface DeactivateAccountInput {
  reason?: string;
}
