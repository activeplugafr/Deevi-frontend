"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Avatar, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { WorkspaceHeader } from "@/components/ui/patterns";
import { Stars, Segmented } from "@/components/ui/bits";
import { AsyncBoundary, EmptyState } from "@/components/ui/states";
import { fullName, humanize, timeAgo } from "@/lib/format";
import {
  IconShield,
  IconMapPin,
  IconChat,
  IconPlus,
  IconSearch,
  IconUsers,
} from "@/components/ui/icons";
import { customersApi } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import type { SavedArtisanRecord } from "@/lib/types";

type SavedArtisanCard = {
  id: string;
  artisanId: string;
  savedAt: string;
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
  premium: boolean;
  avatarUrl: string | null;
};

type AvailabilityTab = "all" | "AVAILABLE" | "BUSY" | "UNAVAILABLE";

function asNumber(value: unknown): number {
  return typeof value === "number" ? value : 0;
}

function normalize(record: SavedArtisanRecord): SavedArtisanCard | null {
  const a = record.artisan;
  if (!a) return null;

  const account = a.user ?? a.users ?? {};
  const firstName = a.first_name ?? account.first_name ?? "";
  const lastName = a.last_name ?? account.last_name ?? "";

  return {
    id: record.id,
    artisanId: String(a.id ?? a.artisan_id ?? ""),
    savedAt: record.created_at,
    firstName,
    lastName,
    name: a.business_name || fullName(firstName, lastName, "Deevi artisan"),
    headline: a.headline || "Verified Deevi artisan",
    location: [a.base_city, a.base_state].filter(Boolean).join(", "),
    rating: asNumber(a.rating_average),
    ratingCount: asNumber(a.rating_count),
    jobsCompleted: asNumber(a.jobs_completed_count),
    yearsExperience:
      typeof a.years_of_experience === "number" ? a.years_of_experience : null,
    availability: a.availability_status ?? null,
    verified: a.verification_status === "APPROVED",
    premium: !!a.is_premium,
    avatarUrl: a.avatar_url ?? a.user?.avatar_url ?? a.users?.avatar_url ?? null,
  };
}

function GridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="skeleton h-56 rounded-card" />
      ))}
    </div>
  );
}

export default function SavedArtisansPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AvailabilityTab>("all");
  const [q, setQ] = useState("");

  const { data, loading, error, reload } = useAsync(
    () => customersApi.savedArtisans(),
    [],
  );

  // A cheap count for the "explore more" card; also confirms the directory is live.
  const { data: directory } = useAsync(
    () => customersApi.artisans({ limit: 1, verificationStatus: "APPROVED" }),
    [],
  );
  const verifiedTotal = directory?.meta.total ?? 0;

  const saved = useMemo(
    () =>
      (data ?? [])
        .map(normalize)
        .filter((a): a is SavedArtisanCard => a !== null),
    [data],
  );

  const counts = useMemo(() => {
    const byStatus: Record<string, number> = {};
    for (const a of saved) {
      if (a.availability) byStatus[a.availability] = (byStatus[a.availability] ?? 0) + 1;
    }
    return byStatus;
  }, [saved]);

  const tabs: { value: AvailabilityTab; label: string }[] = [
    { value: "all", label: `All Saved (${saved.length})` },
    { value: "AVAILABLE", label: `Available (${counts.AVAILABLE ?? 0})` },
    { value: "BUSY", label: `Busy (${counts.BUSY ?? 0})` },
    { value: "UNAVAILABLE", label: `Unavailable (${counts.UNAVAILABLE ?? 0})` },
  ];

  const term = q.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      saved.filter(
        (a) =>
          (tab === "all" || a.availability === tab) &&
          (term === "" ||
            `${a.name} ${a.headline} ${a.location}`.toLowerCase().includes(term)),
      ),
    [saved, tab, term],
  );

  const exploreArtisans = () => router.push("/artisans");
  // A conversation only exists after a job relationship, so the profile is the
  // reliable place to start (or resume) a chat with a saved artisan.
  const messageArtisan = (artisanId: string) => router.push(`/artisans/${artisanId}`);

  return (
    <div>
      <WorkspaceHeader
        eyebrow="Your Trusted Rolodex"
        title="Saved Artisans"
        description="Quick-book direct contacts, review project histories, and monitor ongoing work."
        actions={
          <Badge className="border border-line bg-canvas text-ink-soft">
            <IconUsers size={13} /> {saved.length} saved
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
            placeholder="Search your saved artisans…"
            aria-label="Search saved artisans"
            className="h-11 w-full rounded-control border border-line bg-surface pl-11 pr-3 text-sm text-ink placeholder:text-muted outline-none focus:border-brand-600 focus:ring-[3px] focus:ring-brand-600/15"
          />
        </div>
        <Segmented options={tabs} value={tab} onChange={setTab} />
      </div>

      <AsyncBoundary
        loading={loading}
        error={error}
        onRetry={reload}
        isEmpty={saved.length === 0}
        skeleton={<GridSkeleton />}
        empty={
          <EmptyState
            title="No saved artisans yet"
            message="Save artisans you trust and they'll appear here for quick rebooking."
            icon={<IconUsers size={32} />}
            action={
              <Button size="sm" onClick={exploreArtisans}>
                Browse artisans
              </Button>
            }
          />
        }
      >
        {/* Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <ArtisanCard
              key={a.id}
              artisan={a}
              onMessage={() => messageArtisan(a.artisanId)}
            />
          ))}

          {/* Discover more CTA */}
          <Card className="flex flex-col justify-between gap-4 bg-brand-50/40 p-5">
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-control bg-brand-100 text-brand-600">
                <IconUsers size={20} />
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-ink">
                Looking for someone else?
              </h3>
              <p className="mt-1 text-sm text-muted">
                Explore vetted artisans with verified background checks.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="font-display text-xl font-bold text-brand-700 tnum">
                    {verifiedTotal}
                  </p>
                  <p className="text-xs text-muted">Verified artisans</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-warn-600 tnum">
                    {saved.length}
                  </p>
                  <p className="text-xs text-muted">In your saved list</p>
                </div>
              </div>
            </div>
            <Button fullWidth onClick={exploreArtisans}>
              Explore More Artisans
            </Button>
          </Card>
        </div>

        {saved.length > 0 && filtered.length === 0 && (
          <Card className="mt-4 p-8 text-center text-sm text-muted">
            No saved artisans match that filter.
          </Card>
        )}
      </AsyncBoundary>

      {/* Booking protection banner */}
      <Card className="mt-6 flex flex-col items-start justify-between gap-3 bg-brand-50/40 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand-100 text-brand-600">
            <IconShield size={20} />
          </span>
          <div>
            <p className="font-semibold text-ink">Deevi direct booking</p>
            <p className="text-sm text-muted">
              Book any saved artisan through Deevi — you compare, chat, and settle directly. Nothing
              is charged until you agree the job.
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={() => router.push("/jobs/new")}
          className="shrink-0"
        >
          <IconPlus size={16} /> Post new job
        </Button>
      </Card>
    </div>
  );
}

function ArtisanCard({
  artisan: a,
  onMessage,
}: {
  artisan: SavedArtisanCard;
  onMessage: () => void;
}) {
  return (
    <Card className="flex flex-col p-4">
      <div className="flex items-start gap-3">
        <Avatar
          src={a.avatarUrl}
          firstName={a.firstName || a.name}
          lastName={a.lastName}
          size={44}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{a.name}</p>
          <p className="truncate text-xs text-muted">{a.headline}</p>
          {a.location && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
              <IconMapPin size={12} /> <span className="truncate">{a.location}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1">
          <Stars value={a.rating} size={13} />{" "}
          <span className="font-semibold text-ink">
            {a.rating > 0 ? a.rating.toFixed(1) : "New"}
          </span>
        </span>
        {a.ratingCount > 0 ? (
          <span className="text-muted">{a.ratingCount} reviews</span>
        ) : (
          <span className="text-muted">No reviews yet</span>
        )}
        {a.jobsCompleted > 0 && <span className="text-muted">· {a.jobsCompleted} jobs</span>}
        {a.premium ? (
          <Badge className="bg-brand-50 text-brand-700">Premium</Badge>
        ) : a.verified ? (
          <Badge className="bg-success-50 text-success-700">Verified</Badge>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {a.availability && (
          <Badge className="border border-line bg-canvas text-ink-soft">
            {humanize(a.availability)}
          </Badge>
        )}
        {a.yearsExperience != null && a.yearsExperience > 0 && (
          <Badge className="border border-line bg-canvas text-ink-soft">
            {a.yearsExperience} yrs experience
          </Badge>
        )}
      </div>

      <div className="mt-3 rounded-control bg-canvas px-3 py-2 text-xs text-ink-soft">
        Saved {timeAgo(a.savedAt) || "recently"}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <span className="text-xs text-muted">
          {a.verified ? "Identity verified" : "Deevi artisan"}
        </span>
        <Button size="sm" onClick={onMessage}>
          <IconChat size={16} /> Message
        </Button>
      </div>
    </Card>
  );
}
