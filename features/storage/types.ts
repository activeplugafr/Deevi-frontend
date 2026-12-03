import type { StorageBucket } from "@/lib/types";

/** Storage/upload types — derived from the Deevi backend OpenAPI contract. */

export interface UploadTicket {
  bucket: string;
  path: string;
  uploadUrl: string;
  token: string;
  publicUrl: string | null;
  expiresIn: number;
  maxBytes: number;
  allowedMimeTypes: string[];
}

export interface UploadTicketInput {
  bucket: StorageBucket;
  filename: string;
  mimeType: string;
  sizeBytes?: number;
}
