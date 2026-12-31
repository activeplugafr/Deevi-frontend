import { http } from "@/lib/api/client";
import type { Paginated } from "@/lib/types";
import type {
  Conversation,
  ConversationListParams,
  Message,
  MessagePageParams,
  OpenConversationInput,
  SendMessageInput,
} from "../types";

export const messagesApi = {
  open: (input: OpenConversationInput) =>
    http.post<Conversation>("/conversations", input),

  list: (params?: ConversationListParams) =>
    http.get<Paginated<Conversation>>("/conversations", params),

  unreadCount: () =>
    http.get<{ count?: number; unread?: number; total?: number }>(
      "/conversations/unread-count",
    ),

  get: (id: string) => http.get<Conversation>(`/conversations/${id}`),

  messages: (id: string, params?: MessagePageParams) =>
    http.get<Paginated<Message>>(`/conversations/${id}/messages`, params),

  send: (id: string, input: SendMessageInput) =>
    http.post<Message>(`/conversations/${id}/messages`, input),

  markRead: (id: string) => http.post<void>(`/conversations/${id}/read`),

  deleteMessage: (id: string, messageId: string) =>
    http.del<void>(`/conversations/${id}/messages/${messageId}`),
};
