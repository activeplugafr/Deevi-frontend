import { http } from "@/lib/api/client";
import type {
  AddVerificationDocumentInput,
  ArtisanApplicationStatus,
  PublicArtisan,
  ServiceArea,
  SetArtisanAvailabilityInput,
  SetArtisanServiceAreasInput,
  SetArtisanServicesInput,
  VerificationDocument,
} from "../types";

export const artisansApi = {
  me: () => http.get<PublicArtisan>("/artisans/me"),

  update: (input: Record<string, unknown>) =>
    http.patch<PublicArtisan>("/artisans/me", input),

  setServices: (services: SetArtisanServicesInput["services"]) =>
    http.put<PublicArtisan>("/artisans/me/services", { services }),

  setServiceAreas: (areas: ServiceArea[] | Partial<ServiceArea>[]) =>
    http.put<PublicArtisan>("/artisans/me/service-areas", { areas }),

  setAvailability: (slots: SetArtisanAvailabilityInput["slots"]) =>
    http.put<unknown>("/artisans/me/availability", { slots }),

  addPortfolio: (input: {
    storagePath: string;
    title?: string;
    description?: string;
    mediaType?: string;
    sortOrder?: number;
  }) => http.post<unknown>("/artisans/me/portfolio", input),

  removePortfolio: (id: string) => http.del<void>(`/artisans/me/portfolio/${id}`),

  documents: () => http.get<VerificationDocument[]>("/artisans/me/verification-documents"),

  addDocument: (input: AddVerificationDocumentInput) =>
    http.post<VerificationDocument>("/artisans/me/verification-documents", input),

  documentUrl: (id: string) =>
    http.get<{ url: string }>(`/artisans/me/verification-documents/${id}/url`),

  removeDocument: (id: string) =>
    http.del<void>(`/artisans/me/verification-documents/${id}`),

  submitApplication: (note?: string) =>
    http.post<ArtisanApplicationStatus>("/artisans/me/application", { note }),

  applicationStatus: () => http.get<ArtisanApplicationStatus>("/artisans/me/application"),

  publicProfile: (id: string) => http.get<PublicArtisan>(`/artisans/${id}`),
};
