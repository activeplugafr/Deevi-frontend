"use client";

import { useMutation } from "@tanstack/react-query";
import { uploadFile } from "../api/storage.api";
import type { StorageBucket } from "@/lib/types";

export interface UploadFileInput {
  bucket: StorageBucket;
  file: File;
}

/** Requests a signed ticket and PUTs the file bytes to Supabase Storage. */
export function useUploadFile() {
  return useMutation({
    mutationFn: ({ bucket, file }: UploadFileInput) => uploadFile(bucket, file),
  });
}
