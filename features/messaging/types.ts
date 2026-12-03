import type { PublicArtisan } from "@/features/artisans/types";
import type { JobSummary } from "@/features/jobs/types";

/** Conversation types — derived from the Deevi backend OpenAPI contract. */

export interface Conversation {
  id: string;
  job_post_id: string;
  customer_id: string;
  artisan_id: string;
  status: string;
  last_message_at: string | null;
  last_message_preview: string | null;
  unread_count: number;
  message_count: number;
  // Backend joins a counterparty + job snapshot on GET /conversations/{id}.
  counterparty?: PublicArtisan & { first_name?: string | null; last_name?: string | null };
  job?: JobSummary | null;
  [key: string]: unknown;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  message_type: string;
  attachment_url: string | null;
  read_at: string | null;
  created_at: string;
}

// Query-param shapes are type aliases (not interfaces) so they stay assignable
// to the HTTP client's `Record<string, unknown>` query bag.
export type ConversationListParams = {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
};

export type MessagePageParams = {
  limit?: number;
  before?: string;
};

export interface OpenConversationInput {
  jobPostId: string;
  artisanId: string;
  message?: string;
}

export interface SendMessageInput {
  body?: string;
  attachmentPath?: string;
  attachmentMime?: string;
}
