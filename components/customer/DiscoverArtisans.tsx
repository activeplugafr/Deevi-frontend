"use client";

import Link from "next/link";
import { customersApi } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { Card, Avatar, Badge } from "@/components/ui/primitives";
import { Stars } from "@/components/ui/bits";
import { IconMapPin, IconChevronRight } from "@/components/ui/icons";
import { fullName } from "@/lib/format";
import { browseArtisans, type BrowseArtisan } from "@/lib/mocks/artisans";
import type { PublicArtisan } from "@/lib/types";

type DiscoverArtisan = {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  headline: string;
  location: string;
  rating: number;
  ratingCount: number;
  jobsCompleted: number;
  verified: boolean;
  avatarUrl: string | null;
  skills: string[];
};

/** Pull the artisan list out of the several shapes the endpoint may return. */
function extractList(payload: unknown): PublicArtisan[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload as PublicArtisan[];

  const record = payload as Record<string, unknown>;
  for (const key of ["items", "artisans", "data", "results"]) {
    const value = record[key];
    if (Array.isArray(value)) return value as PublicArtisan[];
  }
  return [];
}

function serviceName(service: NonNullable<PublicArtisan["services"]>[number]): string | null {
  return service.service_name ?? service.name ?? service.services?.name ?? null;
}

function normalizeApi(a: PublicArtisan): DiscoverArtisan {
  const account = a.users ?? {};
  const firstName = a.first_name ?? account.first_name ?? "";
  const lastName = a.last_name ?? account.last_name ?? "";
  const skills = (a.services ?? []).map(serviceName).filter((s): s is string => !!s);
  const location = [a.base_city, a.base_state].filter(Boolean).join(", ");

  return {
    id: String(a.id ?? a.artisan_id ?? ""),
    firstName,
    lastName,
    name: a.business_name || fullName(firstName, lastName, "Deevi artisan"),
    headline: a.headline || skills.slice(0, 2).join(" · ") || "Verified Deevi artisan",
    location,
    rating: typeof a.rating_average === "number" ? a.rating_average : 0,
    ratingCount: typeof a.rating_count === "number" ? a.rating_count : 0,
    jobsCompleted: typeof a.jobs_completed_count === "number" ? a.jobs_completed_count : 0,
    verified: a.verification_status === "APPROVED",
    avatarUrl: a.avatar_url ?? account.avatar_url ?? null,
    skills: skills.slice(0, 3),
  };
}

function normalizeMock(a: BrowseArtisan): DiscoverArtisan {
  return {
    id: a.id,
    firstName: a.firstName,
    lastName: a.lastName,
    name: a.businessName || fullName(a.firstName, a.lastName, "Deevi artisan"),
    headline: a.headline,
    location: a.location,
    rating: a.rating,
    ratingCount: a.reviewCount,
    jobsCompleted: a.jobsCompleted,
    verified: a.verificationStatus === "APPROVED",
    avatarUrl: a.avatarUrl ?? null,
    skills: a.skills.slice(0, 3),
  };
}

/** Home-page teaser of the artisan directory; "View more" opens /artisans. */
export function DiscoverArtisans() {
  const { data, loading } = useAsync(
    () => customersApi.artisans({ limit: 4, verificationStatus: "APPROVED" }),
    [],
  );

  const apiArtisans = extractList(data);
  const artisans =
    apiArtisans.length > 0
      ? apiArtisans.map(normalizeApi)
      : browseArtisans.slice(0, 4).map(normalizeMock);
  const preview = artisans.slice(0, 4);

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Discover artisans</h2>
          <p className="text-xs text-muted">Verified professionals near you.</p>
        </div>
        <Link href="/artisans" className="shrink-0 text-sm font-semibold text-brand-600">
          View more
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-48 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {preview.map((a) => (
            <Link key={a.id} href={`/artisans/${a.id}`} className="group block h-full">
              <Card interactive className="flex h-full flex-col p-4">
                <div className="flex items-start gap-3">
                  <Avatar
                    src={a.avatarUrl}
                    firstName={a.firstName || a.name}
                    lastName={a.lastName}
                    size={44}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{a.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">{a.headline}</p>
                    {a.location && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                        <IconMapPin size={12} /> <span className="truncate">{a.location}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <Stars value={a.rating} size={13} />
                    <span className="font-semibold text-ink">
                      {a.rating > 0 ? a.rating.toFixed(1) : "New"}
                    </span>
                  </span>
                  {a.ratingCount > 0 && <span className="text-muted">({a.ratingCount})</span>}
                  {a.jobsCompleted > 0 && (
                    <span className="text-muted">· {a.jobsCompleted} jobs</span>
                  )}
                </div>

                {a.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {a.skills.map((s) => (
                      <Badge key={s} className="border border-line bg-canvas text-ink-soft">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
                  <span className="text-xs text-muted">
                    {a.verified ? "Identity verified" : "Deevi artisan"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                    View profile <IconChevronRight size={14} />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
