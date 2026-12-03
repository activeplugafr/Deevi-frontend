"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Avatar, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { WorkspaceHeader } from "@/components/ui/patterns";
import { Stars } from "@/components/ui/bits";
import { IconSearch, IconMapPin, IconStar } from "@/components/ui/icons";
// Adjust to wherever your hook file lives
import { useGetCustomerArtisans } from "@/features/customers/hooks/useGetCustomerArtisans";

// Matches the backend response
type Artisan = {
  id: string;
  user_id: string;
  business_name: string | null;
  headline: string | null;
  base_city: string | null;
  availability_status: string;
  verification_status: string;
  is_premium: boolean;
  jobs_completed_count: number;
  rating_average: number;
  rating_count: number;
  years_of_experience: number | null;
  users: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  } | null;
};

function getArtisans(response: unknown): Artisan[] {
  if (Array.isArray(response)) return response;
  const page = response as { items?: Artisan[]; data?: Artisan[] } | undefined;
  return page?.items ?? page?.data ?? [];
}

function fullName(a: Artisan) {
  return [a.users?.first_name, a.users?.last_name].filter(Boolean).join(" ");
}

export default function ArtisansPage() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const { data, isPending, isError, refetch } = useGetCustomerArtisans();
  const artisans = useMemo(() => getArtisans(data), [data]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return artisans;

    return artisans.filter((a) =>
      [a.business_name, fullName(a), a.headline, a.base_city]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [artisans, q]);

  const availableCount = filtered.filter(
    (a) => a.availability_status === "AVAILABLE",
  ).length;

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        eyebrow="Find a vetted artisan"
        title="Artisans"
        description="Browse verified artisans across Lagos and nearby areas. View profiles and request a quote."
        actions={
          <Badge className="border border-line bg-canvas text-ink-soft">
            <IconStar size={13} /> {isPending ? "…" : availableCount} available
          </Badge>
        }
      />

      {/* Controls */}
      <div className="mb-4 space-y-3">
        <div className="relative">
          <IconSearch
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, service or city…"
            aria-label="Search artisans"
            className="h-11 w-full rounded-control border border-line bg-surface pl-11 pr-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand-600 focus:ring-[3px] focus:ring-brand-600/15"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isPending ? (
          <Card className="col-span-full mt-4 p-8 text-center text-sm text-muted">
            Loading artisans…
          </Card>
        ) : isError && !data ? (
          <Card className="col-span-full mt-4 space-y-3 p-8 text-center text-sm text-muted">
            <p>We couldn&apos;t load artisans.</p>
            <Button size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="col-span-full mt-4 p-8 text-center text-sm text-muted">
            {artisans.length === 0
              ? "No artisans available yet."
              : "No artisans match your search."}
          </Card>
        ) : (
          filtered.map((a) => (
            <ArtisanCard
              key={a.id}
              artisan={a}
              onView={() => router.push(`/artisans/${a.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ArtisanCard({
  artisan: a,
  onView,
}: {
  artisan: Artisan;
  onView: () => void;
}) {
  const verified = a.verification_status === "APPROVED";
  const available = a.availability_status === "AVAILABLE";
  const name = a.business_name || fullName(a) || "Artisan";
  const rating = Number(a.rating_average);
  const years = a.years_of_experience;

  return (
    <Card className="flex flex-col h-full group hover:border-brand-200 hover:shadow-md transition-all duration-200">
      <div className="flex items-start gap-3 pt-4 px-4">
        <div className="relative">
          <Avatar
            src={a.users?.avatar_url}
            firstName={a.users?.first_name ?? name}
            lastName={a.users?.last_name ?? ""}
            size={44}
          />
          {verified && (
            <span
              aria-label="Verified"
              className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-success-600 text-white shadow-sm"
            >
              <span className="text-[10px] font-bold">✓</span>
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{name}</p>
          {a.headline && (
            <p className="truncate text-xs text-muted">{a.headline}</p>
          )}
          {a.base_city && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <IconMapPin size={12} /> {a.base_city}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-1">
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {a.rating_count > 0 ? (
            <>
              <span className="inline-flex items-center gap-1">
                <Stars value={rating} size={13} />{" "}
                <span className="font-semibold text-ink">
                  {rating.toFixed(1)}
                </span>
              </span>
              <span className="text-muted">({a.rating_count})</span>
            </>
          ) : (
            <span className="text-muted">No reviews yet</span>
          )}
          {a.jobs_completed_count > 0 && (
            <span className="text-muted">
              · {a.jobs_completed_count}{" "}
              {a.jobs_completed_count === 1 ? "job" : "jobs"}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {verified && (
            <Badge className="bg-success-50 text-success-700 border-success-600/20 text-xs">
              Verified
            </Badge>
          )}
          {a.is_premium && (
            <Badge className="border border-line bg-canvas text-ink-soft text-xs">
              Premium
            </Badge>
          )}
          {years != null && years > 0 && (
            <Badge className="border border-line bg-canvas text-ink-soft text-xs">
              {years} {years === 1 ? "yr" : "yrs"} experience
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-auto py-4 border-t border-line px-4 flex items-center justify-between">
        <span
          className={`text-sm font-medium ${available ? "text-success-700" : "text-muted"}`}
        >
          {available ? "Available" : "Unavailable"}
        </span>
        <Button size="sm" onClick={onView} className="shrink-0">
          View profile
        </Button>
      </div>
    </Card>
  );
}
