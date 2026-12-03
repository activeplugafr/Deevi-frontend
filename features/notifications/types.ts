/** Notification types — derived from the Deevi backend OpenAPI contract. */

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  entity_type: string | null;
  entity_id: string | null;
  priority: string;
  read_at: string | null;
  created_at: string;
}

// Type alias (not an interface) so it stays assignable to the HTTP client's
// `Record<string, unknown>` query bag.
export type NotificationListParams = {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
  type?: string;
};
