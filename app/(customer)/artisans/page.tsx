"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Avatar, Badge, Select } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { WorkspaceHeader } from "@/components/ui/patterns";
import { Stars } from "@/components/ui/bits";
import { AsyncBoundary, EmptyState } from "@/components/ui/states";
import { Pagination } from "@/components/ui/Pagination";
import { fullName, humanize } from "@/lib/format";
import {
  IconSearch,
  IconMapPin,
  IconStar,
  IconShield,
} from "@/components/ui/icons";
import { catalogueApi, customersApi } from "@/lib/api";
import { useAsync, useDebounced, usePaginated } from "@/lib/hooks";
import type { PublicArtisan } from "@/lib/types";

type DirectoryArtisan = {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  headline: string;
  location: string;
  rating: number;
  ratingCount: number;
  jobsCompleted: number;
  yearsExperience: number | null;
  availability: string | null;
  verified: boolean;
  avatarUrl: string | null;
};

function asNumber(value: unknown): number {
  return typeof value === "number" ? value : 0;
}

function normalize(a: PublicArtisan): DirectoryArtisan {
  const account = a.users ?? {};
  const firstName = a.first_name ?? account.first_name ?? "";
  const lastName = a.last_name ?? account.last_name ?? "";
  const location = [a.base_city, a.base_state].filter(Boolean).join(", ");

  return {
    id: String(a.id ?? a.artisan_id ?? ""),
    firstName,
    lastName,
    name: a.business_name || fullName(firstName, lastName, "Deevi artisan"),
    headline: a.headline || "Verified Deevi artisan",
    location,
    rating: asNumber(a.rating_average),
    ratingCount: asNumber(a.rating_count),
    jobsCompleted: asNumber(a.jobs_completed_count),
    yearsExperience:
      typeof a.years_of_experience === "number" ? a.years_of_experience : null,
    availability: a.availability_status ?? null,
    verified: a.verification_status === "APPROVED",
    avatarUrl: a.avatar_url ?? account.avatar_url ?? null,
  };
}

function matchesTerm(a: PublicArtisan, term: string): boolean {
  const haystack = [
    a.business_name,
    a.headline,
    a.first_name,
    a.last_name,
    a.users?.first_name,
    a.users?.last_name,
    a.base_city,
    a.base_state,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(term);
}

function GridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="skeleton h-56 rounded-card" />
      ))}
    </div>
  );
}

export default function ArtisansPage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [serviceId, setServiceId] = useState("");
  const debouncedQ = useDebounced(q, 350);
  const term = debouncedQ.trim().toLowerCase();

  const { data: tree } = useAsync(() => catalogueApi.tree(), []);

  const { data, loading, error, reload, page, setPage } = usePaginated(
    (p) =>
      customersApi.artisans({
        // Search across the directory: the backend accepts `q` but does not
        // apply it yet, so we pull one large page and filter client-side.
        page: term ? 1 : p,
        limit: term ? 100 : 12,
        verificationStatus: "APPROVED",
        serviceId: serviceId || undefined,
        q: term || undefined,
      }),
    [serviceId, term],
  );

  const artisans = useMemo(() => {
    const items = data?.items ?? [];
    return (term ? items.filter((a) => matchesTerm(a, term)) : items).map(
      normalize,
    );
  }, [data, term]);

  const total = term ? artisans.length : (data?.meta.total ?? artisans.length);

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        eyebrow="Find a vetted artisan"
        title="Artisans"
        description="Browse verified artisans, compare ratings, and view profiles before you hire."
        actions={
          <Badge className="border border-line bg-canvas text-ink-soft">
            <IconStar size={13} /> {total} available
          </Badge>
        }
      />

      {/* Controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <IconSearch
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search artisans by name, trade or location…"
            aria-label="Search artisans"
            className="h-11 w-full rounded-control border border-line bg-surface pl-11 pr-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand-600 focus:ring-[3px] focus:ring-brand-600/15"
          />
        </div>
        <Select
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
          aria-label="Filter by service"
          className="sm:w-64 sm:shrink-0"
        >
          <option value="">All services</option>
          {tree?.map((category) => (
            <optgroup key={category.id} label={category.name}>
              {category.services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>

      <AsyncBoundary
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={artisans.length === 0}
        skeleton={<GridSkeleton />}
        empty={
          <EmptyState
            title="No artisans found"
            message="Try a different search term or service, or post a job and let relevant artisans apply."
            icon={<IconSearch size={32} />}
            action={
              term || serviceId ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQ("");
                    setServiceId("");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        }
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {artisans.map((a) => (
            <ArtisanCard
              key={a.id}
              artisan={a}
              onView={() => router.push(`/artisans/${a.id}`)}
            />
          ))}
        </div>
        {!term && data && (
          <Pagination meta={data.meta} page={page} onPage={setPage} />
        )}
      </AsyncBoundary>
    </div>
  );
}

function ArtisanCard({
  artisan: a,
  onView,
}: {
  artisan: DirectoryArtisan;
  onView: () => void;
}) {
  return (
    <Card className="relative flex h-full flex-col transition-all duration-200 group hover:border-brand-200 hover:shadow-md">
      {/* Verification badge */}
      {/* <div className="absolute left-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-line bg-white/90 px-2.5 py-1 shadow-sm backdrop-blur-sm">
        <IconShield size={12} className="text-brand-600" />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
          {a.verified ? "Verified" : "Artisan"}
        </span>
      </div> */}

      <div className="flex items-start gap-3 px-4 pt-4">
        <div className="relative">
          <Avatar
            src={a.avatarUrl}
            firstName={a.firstName || a.name}
            lastName={a.lastName}
            size={44}
          />
          {a.verified && (
            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-success-600 text-white shadow-sm">
              <span className="text-[10px] font-bold">✓</span>
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{a.name}</p>
          <p className="truncate text-xs text-muted">{a.headline}</p>
          {a.location && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <IconMapPin size={12} />{" "}
              <span className="truncate">{a.location}</span>
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-1">
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1">
            <Stars value={a.rating} size={13} />{" "}
            <span className="font-semibold text-ink">
              {a.rating > 0 ? a.rating.toFixed(1) : "New"}
            </span>
          </span>
          {a.ratingCount > 0 && (
            <span className="text-muted">({a.ratingCount})</span>
          )}
          {a.jobsCompleted > 0 && (
            <span className="text-muted">· {a.jobsCompleted} jobs</span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {a.yearsExperience != null && a.yearsExperience > 0 && (
            <Badge className="border border-line bg-canvas text-xs text-ink-soft">
              {a.yearsExperience} yrs experience
            </Badge>
          )}
          {a.availability && (
            <Badge className="border border-line bg-canvas text-xs text-ink-soft">
              {humanize(a.availability)}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-line px-4 pt-4">
        <span className="text-xs text-muted">
          {a.verified ? "Identity verified" : "Deevi artisan"}
        </span>
        <Button size="sm" onClick={onView} className="shrink-0">
          View profile
        </Button>
      </div>
    </Card>
  );
}
