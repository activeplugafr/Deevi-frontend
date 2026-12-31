export const artisansQueryKeys = {
  all: ["artisans"] as const,

  me: () => [...artisansQueryKeys.all, "me"] as const,

  publicProfile: (id: string) => [...artisansQueryKeys.all, "profile", id] as const,

  documents: () => [...artisansQueryKeys.all, "documents"] as const,

  documentUrl: (id: string) =>
    [...artisansQueryKeys.all, "document-url", id] as const,

  applicationStatus: () =>
    [...artisansQueryKeys.all, "application-status"] as const,
};
