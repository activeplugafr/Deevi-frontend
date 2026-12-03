import type { ReportCategory, ReportStatus } from "@/lib/types";

/** Report / dispute types — derived from the Deevi backend OpenAPI contract. */

export interface Report {
  id: string;
  reference: string;
  category: ReportCategory;
  description: string;
  status: ReportStatus;
  priority: string;
  resolution: string | null;
  resolved_at: string | null;
  created_at: string;
  [key: string]: unknown;
}

export interface Dispute {
  id: string;
  job_id?: string;
  reason?: string;
  status?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface CreateReportInput {
  category: ReportCategory;
  description: string;
  reportedUserId?: string;
  jobPostId?: string;
  jobId?: string;
  messageId?: string;
  evidenceUrls?: string[];
}

export interface CreateDisputeInput {
  jobId: string;
  reason: string;
  details?: string;
}
