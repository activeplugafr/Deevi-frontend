"use client";

import { useMutation } from "@tanstack/react-query";
import { reportsApi } from "../api/reports.api";
import type { CreateReportInput } from "../types";

export function useCreateReport() {
  return useMutation({
    mutationFn: (input: CreateReportInput) => reportsApi.create(input),
  });
}
