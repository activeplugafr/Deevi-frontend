/** Admin/ops types — derived from the Deevi backend OpenAPI contract. */

export type AdminMetrics = Record<string, unknown>;

export interface AdminUser {
  id: string;
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  status?: string;
  roles?: string[];
  created_at?: string;
  [key: string]: unknown;
}

// Query-param shapes are type aliases (not interfaces) so they stay assignable
// to the HTTP client's `Record<string, unknown>` query bag.
export type AdminUserListParams = {
  page?: number;
  limit?: number;
  q?: string;
  role?: string;
  status?: string;
};

export type VerificationQueueParams = {
  page?: number;
  limit?: number;
  status?: string;
};

export type AdminJobListParams = {
  page?: number;
  limit?: number;
  status?: string;
  q?: string;
};

export type AdminReportListParams = {
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
  category?: string;
};

export type AdminDisputeListParams = {
  page?: number;
  limit?: number;
  status?: string;
};

export interface ReviewApplicationInput {
  decision: "APPROVED" | "REJECTED" | "UNDER_REVIEW";
  rejectionReason?: string;
  notes?: string;
}
