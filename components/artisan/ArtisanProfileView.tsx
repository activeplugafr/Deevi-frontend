"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  applicationsApi,
  artisansApi,
  customersApi,
  jobsApi,
  messagesApi,
  reviewsApi,
} from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { messageFor } from "@/lib/errors";
import { useToast } from "@/components/ui/Toast";
import { Card, Avatar, VerifiedPill, Badge } from "@/components/ui/primitives";
import { Button, LinkButton } from "@/components/ui/Button";
import { Loading, ErrorState, EmptyState } from "@/components/ui/states";
import { Modal } from "@/components/ui/Modal";
import { ReviewModal } from "@/components/jobs/ReviewModal";
import { Stars, DemoBadge, JobStatusBadge } from "@/components/ui/bits";
import { RailLayout, SectionCard } from "@/components/ui/patterns";
import { fullName, naira, humanize, timeAgo, dateOnly } from "@/lib/format";
import {
  IconMapPin,
  IconCheck,
  IconChat,
  IconBookmark,
  IconStar,
  IconBriefcase,
  IconClock,
  IconShield,
  IconUsers,
  IconGrid,
  IconUser,
} from "@/components/ui/icons";
import { browseArtisans, type BrowseArtisan } from "@/lib/mocks/artisans";
import type {
  Conversation,
  JobSummary,
  PublicArtisan,
  Review,
  ReviewSummary,
} from "@/lib/types";

/* -------------------------------------------------------------------------- */
/*                             Normalised view model                          */
/* -------------------------------------------------------------------------- */

type ProfileService = {
  name: string;
  category: string | null;
  priceMin: number | null;
  priceMax: number | null;
  priceUnit: string | null;
  years: number | null;
};

type ProfileArea = {
  label: string | null;
  neighbourhood: string | null;
  city: string | null;
  state: string | null;
  radiusKm: number | null;
};

type ProfileWork = {
  id: string;
  title: string | null;
  description: string | null;
  url: string;
  mediaType: string;
};

type ProfileReview = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  reviewerName: string;
  reviewerAvatar: string | null;
};

type ProfileArtisan = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  name: string;
  headline: string | null;
  bio: string | null;
  verified: boolean;
  premium: boolean;
  rating: number;
  ratingCount: number;
  jobsCompleted: number;
  yearsExperience: number | null;
  location: string | null;
  city: string | null;
  state: string | null;
  avatarUrl: string | null;
  availabilityStatus: string | null;
  memberSince: string | null;
  baseRate: number | null;
  baseRateLabel: string | null;
  services: ProfileService[];
  serviceAreas: ProfileArea[];
  portfolio: ProfileWork[];
  recentReviews: ProfileReview[];
};

type CustomerContext = {
  isSaved: boolean;
  conversations: Conversation[];
  jobs: JobSummary[];
};

type ReviewTarget = {
  engagementId: string;
  canReview: boolean;
  reason: string | null;
  existingReviewId: string | null;
};

type ReviewPageData = {
  items: ProfileReview[];
  total: number;
  summary: ReviewSummary | null;
};

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function pickStr(r: JsonRecord | null | undefined, ...keys: string[]): string | null {
  for (const key of keys) {
    const v = r?.[key];
    if (typeof v === "string" && v.trim() !== "") return v;
  }
  return null;
}

function pickNum(r: JsonRecord | null | undefined, ...keys: string[]): number | null {
  for (const key of keys) {
    const v = r?.[key];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) {
      return Number(v);
    }
  }
  return null;
}

function pickBool(r: JsonRecord | null | undefined, ...keys: string[]): boolean {
  return keys.some((key) => !!r?.[key]);
}

function pickArr(r: JsonRecord | null | undefined, ...keys: string[]): JsonRecord[] {
  for (const key of keys) {
    const value = r?.[key];
    if (Array.isArray(value)) {
      return value.filter((entry): entry is JsonRecord => !!asRecord(entry));
    }
  }
  return [];
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

const PRICE_UNITS: Record<string, string> = {
  PER_JOB: "per job",
  PER_HOUR: "per hour",
  PER_DAY: "per day",
  PER_UNIT: "per unit",
  NEGOTIABLE: "negotiable",
};

function rateText(service: ProfileService): string {
  const { priceMin, priceMax } = service;
  if (priceMin == null && priceMax == null) {
    return service.priceUnit === "NEGOTIABLE" ? "Negotiable" : "Ask for a quote";
  }
  if (priceMin != null && priceMax != null && priceMin !== priceMax) {
    return `${naira(priceMin)} – ${naira(priceMax)}`;
  }
  if (priceMin != null) return `From ${naira(priceMin)}`;
  return `Up to ${naira(priceMax)}`;
}

function rateUnit(service: ProfileService): string {
  if (service.priceMin == null && service.priceMax == null) return "";
  return PRICE_UNITS[service.priceUnit ?? "PER_JOB"] ?? humanize(service.priceUnit ?? "");
}

function normalizeApi(raw: PublicArtisan): ProfileArtisan {
  const a = raw as unknown as JsonRecord;
  const user = asRecord(a.user) ?? asRecord(a.users);

  const firstName =
    pickStr(user, "firstName", "first_name") ?? pickStr(a, "first_name") ?? "";
  const lastName =
    pickStr(user, "lastName", "last_name") ?? pickStr(a, "last_name") ?? "";
  const businessName = pickStr(a, "business_name");
  const city = pickStr(a, "base_city");
  const state = pickStr(a, "base_state");

  const services = pickArr(a, "services").map((entry): ProfileService => {
    const parent = asRecord(entry.services);
    const sub = asRecord(entry.sub_services);
    const subName = pickStr(sub, "name");
    const parentName = pickStr(parent, "name");
    return {
      name: subName ?? parentName ?? pickStr(entry, "service_name", "name") ?? "Service",
      category: subName ? parentName : null,
      priceMin: pickNum(entry, "price_min"),
      priceMax: pickNum(entry, "price_max"),
      priceUnit: pickStr(entry, "price_unit"),
      years: pickNum(entry, "years_experience"),
    };
  });

  const serviceAreas = pickArr(a, "serviceAreas", "service_areas").map(
    (area): ProfileArea => ({
      label: pickStr(area, "label"),
      neighbourhood: pickStr(area, "neighbourhood"),
      city: pickStr(area, "city"),
      state: pickStr(area, "state"),
      radiusKm: pickNum(area, "radius_km"),
    }),
  );

  const portfolio = pickArr(a, "portfolio")
    .map((item, index): ProfileWork | null => {
      const url = pickStr(item, "public_url", "url");
      if (!url) return null;
      return {
        id: pickStr(item, "id") ?? `work-${index}`,
        title: pickStr(item, "title"),
        description: pickStr(item, "description"),
        url,
        mediaType: (pickStr(item, "media_type") ?? "IMAGE").toUpperCase(),
      };
    })
    .filter((item): item is ProfileWork => item !== null);

  const recentReviews = pickArr(a, "recentReviews", "recent_reviews").map(
    (review, index): ProfileReview => ({
      id: pickStr(review, "id") ?? `review-${index}`,
      rating: pickNum(review, "rating") ?? 0,
      comment: pickStr(review, "comment"),
      createdAt: pickStr(review, "created_at") ?? "",
      reviewerName: "Verified customer",
      reviewerAvatar: null,
    }),
  );

  return {
    id: pickStr(a, "id", "artisan_id") ?? "",
    userId: pickStr(user, "id") ?? pickStr(a, "user_id") ?? "",
    firstName,
    lastName,
    name:
      businessName ??
      fullName(firstName, lastName, "Deevi artisan"),
    headline: pickStr(a, "headline"),
    bio: pickStr(a, "bio"),
    verified: pickStr(a, "verification_status") === "APPROVED",
    premium: pickBool(a, "is_premium"),
    rating: pickNum(a, "rating_average") ?? 0,
    ratingCount: pickNum(a, "rating_count") ?? 0,
    jobsCompleted: pickNum(a, "jobs_completed_count") ?? 0,
    yearsExperience: pickNum(a, "years_of_experience"),
    location: [city, state].filter(Boolean).join(", ") || null,
    city,
    state,
    avatarUrl:
      pickStr(user, "avatarUrl", "avatar_url") ?? pickStr(a, "avatar_url"),
    availabilityStatus: pickStr(a, "availability_status"),
    memberSince:
      pickStr(user, "memberSince", "created_at") ?? pickStr(a, "created_at"),
    baseRate: null,
    baseRateLabel: null,
    services,
    serviceAreas,
    portfolio,
    recentReviews,
  };
}

function normalizeMock(a: BrowseArtisan): ProfileArtisan {
  const name = a.businessName || fullName(a.firstName, a.lastName, "Deevi artisan");
  return {
    id: a.id,
    userId: "",
    firstName: a.firstName,
    lastName: a.lastName,
    name,
    headline: a.headline,
    bio: null,
    verified: a.verificationStatus === "APPROVED",
    premium: false,
    rating: a.rating,
    ratingCount: a.reviewCount,
    jobsCompleted: a.jobsCompleted,
    yearsExperience: a.yearsExperience ?? null,
    location: a.location,
    city: a.location,
    state: null,
    avatarUrl: a.avatarUrl ?? null,
    availabilityStatus: null,
    memberSince: null,
    baseRate: a.baseRate,
    baseRateLabel: a.baseRateLabel,
    services: a.skills.map((skill) => ({
      name: skill,
      category: a.trade,
      priceMin: null,
      priceMax: null,
      priceUnit: null,
      years: a.yearsExperience ?? null,
    })),
    serviceAreas: a.location
      ? [
          {
            label: null,
            neighbourhood: null,
            city: a.location,
            state: null,
            radiusKm: null,
          },
        ]
      : [],
    portfolio: [],
    recentReviews: [],
  };
}

function normalizeReview(review: Review): ProfileReview {
  const reviewer = asRecord(review.reviewer);
  return {
    id: review.id,
    rating: typeof review.rating === "number" ? review.rating : 0,
    comment: review.comment,
    createdAt: review.created_at,
    reviewerName: reviewer
      ? fullName(
          pickStr(reviewer, "first_name"),
          pickStr(reviewer, "last_name"),
          "Verified customer",
        )
      : "Verified customer",
    reviewerAvatar: pickStr(reviewer, "avatar_url"),
  };
}

function areaText(area: ProfileArea): string {
  return (
    [area.neighbourhood, area.city, area.state].filter(Boolean).join(", ") ||
    area.label ||
    "Service area"
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Screen                                   */
/* -------------------------------------------------------------------------- */

/** Public artisan profile — rates, proof of work, reviews, and hiring actions. */
export function ArtisanProfileView({ artisanId }: { artisanId: string }) {
  const router = useRouter();
  const toast = useToast();

  const {
    data: apiArtisan,
    loading: apiLoading,
    error: apiError,
    reload: reloadProfile,
  } = useAsync(() => artisansApi.publicProfile(artisanId), [artisanId]);

  const mock = browseArtisans.find((a) => a.id === artisanId);
  const isMock = !apiArtisan && !!mock;
  const data: ProfileArtisan | null = apiArtisan
    ? normalizeApi(apiArtisan)
    : mock
      ? normalizeMock(mock)
      : null;

  const { data: context, reload: reloadContext } = useAsync<CustomerContext>(
    async () => {
      const [isSaved, conversations, jobs] = await Promise.all([
        customersApi
          .artisanSavedStatus(artisanId)
          .then((r) => Boolean((r as { isSaved?: boolean } | null)?.isSaved))
          .catch(() => false),
        messagesApi
          .list({ limit: 100 })
          .then((r) => r.items)
          .catch(() => [] as Conversation[]),
        jobsApi
          .mine({ limit: 100 })
          .then((r) => r.items)
          .catch(() => [] as JobSummary[]),
      ]);

      return {
        isSaved,
        conversations,
        jobs,
      };
    },
    [artisanId],
  );

  const { data: reviewData, reload: reloadReviews } = useAsync<ReviewPageData | null>(
    async () => {
      try {
        const [page, summary] = await Promise.all([
          reviewsApi.forArtisan(artisanId, { limit: 6 }),
          reviewsApi.summary(artisanId),
        ]);
        return {
          items: page.items.map(normalizeReview),
          total: page.meta.total,
          summary,
        };
      } catch {
        return null;
      }
    },
    [artisanId],
  );

  const [savedOverride, setSavedOverride] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [messageHelp, setMessageHelp] = useState(false);
  const [lightbox, setLightbox] = useState<ProfileWork | null>(null);
  const [reviewJob, setReviewJob] = useState<{
    engagementId: string;
  } | null>(null);
  const [resolvingReviewId, setResolvingReviewId] = useState<string | null>(null);

  const jobs = context?.jobs ?? [];
  const relatedJobs = useMemo(
    () => (context?.jobs ?? []).filter((job) => job.selected_artisan_id === artisanId),
    [context, artisanId],
  );
  const completedRelatedJobs = useMemo(
    () => relatedJobs.filter((job) => job.status === "COMPLETED"),
    [relatedJobs],
  );

  // Reviews hang off the engagement row, not the job post, so a completed job
  // post has to be resolved to its `jobs` record before eligibility is known.
  const { data: reviewInfo, reload: reloadReviewInfo } = useAsync<
    Map<string, ReviewTarget>
  >(
    async () => {
      const entries = await Promise.all(
        completedRelatedJobs.map(async (job) => {
          try {
            const detail = await jobsApi.get(job.id);
            const engagementId = detail.engagement?.id;
            if (!engagementId) return null;
            const eligibility = await reviewsApi.eligibility(engagementId);
            const target: ReviewTarget = {
              engagementId,
              canReview: Boolean(eligibility?.canReview),
              reason: eligibility?.reason ?? null,
              existingReviewId: eligibility?.existingReviewId ?? null,
            };
            return [job.id, target] as const;
          } catch {
            return null;
          }
        }),
      );
      return new Map(
        entries.filter(
          (entry): entry is readonly [string, ReviewTarget] => entry !== null,
        ),
      );
    },
    [completedRelatedJobs],
    { enabled: completedRelatedJobs.length > 0 },
  );

  const reviewableJobs = useMemo(
    () =>
      completedRelatedJobs.filter((job) => reviewInfo?.get(job.id)?.canReview),
    [completedRelatedJobs, reviewInfo],
  );

  const existingConversation = context?.conversations.find(
    (conversation) =>
      String(conversation.artisan_id) === artisanId ||
      (!!data?.userId &&
        String(conversation.artisan_user_id ?? "") === data.userId),
  );
  const selectedJob = relatedJobs[0];

  if (apiLoading && !mock) return <Loading label="Loading profile…" />;
  if (apiError && !mock) {
    return <ErrorState error={apiError} onRetry={reloadProfile} />;
  }
  if (!data) return <ErrorState error={apiError} onRetry={reloadProfile} />;

  const isSaved = savedOverride ?? context?.isSaved ?? false;
  const availability = data.availabilityStatus;
  const availabilityClass =
    availability === "AVAILABLE"
      ? "bg-success-50 text-success-600 border border-success-600/20"
      : availability === "BUSY"
        ? "bg-warn-50 text-warn-600 border border-warn-500/30"
        : "bg-canvas text-muted border border-line";

  const summary = reviewData?.summary ?? null;
  const overallRating =
    summary && (summary.total ?? 0) > 0 && summary.average != null
      ? summary.average
      : data.rating;
  const overallCount = summary?.total ?? reviewData?.total ?? data.ratingCount;
  const reviews =
    reviewData?.items && reviewData.items.length > 0
      ? reviewData.items
      : data.recentReviews;
  const distribution = summary?.distribution;

  const personName = fullName(data.firstName, data.lastName, "");
  const firstName = data.firstName || data.name.split(" ")[0];

  const startingRate =
    data.services.find((service) => service.priceMin != null)?.priceMin ?? null;
  const shownRate = startingRate ?? data.baseRate;

  /* ------------------------------ actions ------------------------------ */

  async function toggleSaved() {
    if (saving) return;
    const next = !isSaved;
    setSavedOverride(next);
    setSaving(true);
    try {
      if (next) await customersApi.saveArtisan(artisanId);
      else await customersApi.removeSavedArtisan(artisanId);
      toast.success(
        next ? "Added to your saved artisans." : "Removed from your saved artisans.",
      );
      reloadContext();
    } catch (err) {
      setSavedOverride(!next);
      toast.error(messageFor(err));
    } finally {
      setSaving(false);
    }
  }

  async function messageArtisan() {
    if (messaging) return;
    setMessaging(true);
    try {
      if (existingConversation) {
        router.push(`/messages/${existingConversation.id}`);
        return;
      }

      let jobPostId = selectedJob?.id ?? null;

      // No selected job yet: look through jobs this artisan applied to. The
      // backend only opens a thread where a real application relationship
      // exists, so we check candidates lazily instead of guessing.
      if (!jobPostId) {
        const candidates = jobs
          .filter((job) => (job.applications_count ?? 0) > 0)
          .slice(0, 5);
        for (const job of candidates) {
          try {
            const applications = await applicationsApi.forJob(job.id, {
              limit: 50,
            });
            const applied = applications.items.some(
              (application) =>
                String(application.artisan_id ?? application.artisan?.id ?? "") ===
                artisanId,
            );
            if (applied) {
              jobPostId = job.id;
              break;
            }
          } catch {
            // Try the next candidate; a single failed lookup shouldn't block chat.
          }
        }
      }

      if (!jobPostId) {
        setMessageHelp(true);
        return;
      }

      const conversation = await messagesApi.open({ jobPostId, artisanId });
      router.push(`/messages/${conversation.id}`);
    } catch (err) {
      if ((err as { code?: string })?.code === "NO_RELATIONSHIP") {
        setMessageHelp(true);
      } else {
        toast.error(messageFor(err));
      }
    } finally {
      setMessaging(false);
    }
  }

  async function openReview(job: JobSummary) {
    if (resolvingReviewId) return;
    const known = reviewInfo?.get(job.id);
    if (known) {
      if (!known.canReview) {
        toast.show(known.reason ?? "This job can't be reviewed right now.", "info");
        return;
      }
      setReviewJob({ engagementId: known.engagementId });
      return;
    }

    setResolvingReviewId(job.id);
    try {
      const detail = await jobsApi.get(job.id);
      const engagementId = detail.engagement?.id;
      if (!engagementId) {
        toast.error("We couldn't find the completed engagement for this job.");
        return;
      }
      const eligibility = await reviewsApi.eligibility(engagementId);
      if (!eligibility?.canReview) {
        toast.show(
          eligibility?.reason ?? "This job can't be reviewed right now.",
          "info",
        );
        reloadContext();
        return;
      }
      setReviewJob({ engagementId });
    } catch (err) {
      toast.error(messageFor(err));
    } finally {
      setResolvingReviewId(null);
    }
  }

  function reviewSubmitted() {
    setReviewJob(null);
    reloadContext();
    reloadReviewInfo();
    reloadReviews();
    reloadProfile();
  }

  /* ------------------------------- render ------------------------------- */

  return (
    <div className="space-y-4">
      {/* Hero */}
      <Card className="overflow-hidden p-0">
        <div className="relative h-24 bg-gradient-to-r from-brand-600 via-brand-700 to-brand-950">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle at 18% 25%, #fff 0, transparent 28%), radial-gradient(circle at 82% 10%, #fff 0, transparent 24%)",
            }}
          />
          <div className="absolute right-4 top-4 flex items-center gap-2">
            {isMock ? <DemoBadge /> : null}
            {data.premium ? (
              <Badge className="border border-white/20 bg-white/15 text-white">
                Premium
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="px-5 pb-5 sm:px-6 mt-14">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 items-end gap-4">
              <Avatar
                src={data.avatarUrl}
                firstName={data.firstName || data.name}
                lastName={data.lastName}
                size={88}
                className="ring-4 ring-surface shadow-card"
              />
              <div className="min-w-0 pb-1">
                <h1 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {data.name}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {data.verified ? (
                    <VerifiedPill />
                  ) : (
                    <Badge className="border border-line bg-canvas text-ink-soft">
                      Artisan
                    </Badge>
                  )}
                  {availability ? (
                    <Badge className={availabilityClass}>
                      {humanize(availability)}
                    </Badge>
                  ) : null}
                  {shownRate != null ? (
                    <Badge className="border border-line bg-canvas text-ink-soft">
                      From {naira(shownRate)}
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {reviewableJobs.length > 0 ? (
                <Button
                  size="sm"
                  onClick={() => openReview(reviewableJobs[0])}
                  loading={resolvingReviewId === reviewableJobs[0].id}
                >
                  <IconStar size={15} /> Leave a review
                </Button>
              ) : null}
              <Button
                variant="secondary"
                size="sm"
                onClick={messageArtisan}
                loading={messaging}
              >
                <IconChat size={16} /> Message
              </Button>
              <Button
                variant={isSaved ? "subtle" : "secondary"}
                size="sm"
                onClick={toggleSaved}
                loading={saving}
                aria-pressed={isSaved}
              >
                <IconBookmark size={16} /> {isSaved ? "Saved" : "Save"}
              </Button>
            </div>
          </div>

          {data.headline ? (
            <p className="mt-3 max-w-3xl text-sm text-ink-soft">{data.headline}</p>
          ) : null}
          {personName && personName !== data.name ? (
            <p className="mt-1 text-xs text-muted">By {personName}</p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
            {data.location ? (
              <span className="inline-flex items-center gap-1">
                <IconMapPin size={14} /> {data.location}
              </span>
            ) : null}
            {data.memberSince ? (
              <span className="inline-flex items-center gap-1">
                <IconClock size={14} /> On Deevi since {dateOnly(data.memberSince)}
              </span>
            ) : null}
            {data.jobsCompleted > 0 ? (
              <span className="inline-flex items-center gap-1">
                <IconBriefcase size={14} /> {data.jobsCompleted} jobs completed
              </span>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4">
            <HeroStat
              icon={<IconStar size={16} />}
              label="Rating"
              value={overallRating > 0 ? overallRating.toFixed(1) : "New"}
              hint={
                overallCount > 0
                  ? plural(overallCount, "review", "reviews")
                  : "No reviews yet"
              }
            />
            <HeroStat
              icon={<IconBriefcase size={16} />}
              label="Jobs completed"
              value={String(data.jobsCompleted)}
            />
            <HeroStat
              icon={<IconCheck size={16} />}
              label="Experience"
              value={data.yearsExperience ? `${data.yearsExperience} yrs` : "—"}
            />
            <HeroStat
              icon={<IconShield size={16} />}
              label="Availability"
              value={availability ? humanize(availability) : "—"}
            />
          </div>
        </div>
      </Card>

      <RailLayout
        rail={
          <>
            <SectionCard icon={<IconShield size={18} />} title="Deevi verified">
              <ul className="space-y-2.5 text-sm text-ink-soft">
                {data.verified ? (
                  <TrustLine>Identity checked by Deevi</TrustLine>
                ) : null}
                <TrustLine>
                  {data.jobsCompleted > 0
                    ? `${data.jobsCompleted} completed jobs on Deevi`
                    : "New to the Deevi marketplace"}
                </TrustLine>
                <TrustLine>Direct booking — you settle with the artisan</TrustLine>
                <TrustLine>Report a problem any time</TrustLine>
              </ul>
            </SectionCard>

            {data.serviceAreas.length > 0 ? (
              <SectionCard icon={<IconMapPin size={18} />} title="Works in">
                <div className="flex flex-wrap gap-1.5">
                  {data.serviceAreas.map((area, index) => (
                    <span
                      key={`${areaText(area)}-${index}`}
                      className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-xs text-ink-soft"
                    >
                      <IconMapPin size={12} className="text-muted" />
                      {areaText(area)}
                      {area.radiusKm != null ? (
                        <span className="text-muted">· {area.radiusKm} km</span>
                      ) : null}
                    </span>
                  ))}
                </div>
              </SectionCard>
            ) : null}

            {relatedJobs.length > 0 ? (
              <SectionCard
                icon={<IconUsers size={18} />}
                title={`Your history with ${firstName}`}
              >
                <div className="space-y-2">
                  {relatedJobs.slice(0, 4).map((job) => {
                    const info = reviewInfo?.get(job.id);
                    const reviewed = !!info?.existingReviewId;
                    return (
                      <div
                        key={job.id}
                        className="rounded-control border border-line bg-canvas/50 p-3"
                      >
                        <p className="truncate text-sm font-medium text-ink">
                          {job.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <JobStatusBadge status={job.status} />
                          {job.created_at ? (
                            <span className="text-xs text-muted">
                              {dateOnly(job.created_at)}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-2.5">
                          {job.status === "COMPLETED" ? (
                            reviewed ? (
                              <Badge className="bg-success-50 text-success-600 border border-success-600/20">
                                <IconCheck size={12} /> Reviewed
                              </Badge>
                            ) : (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => openReview(job)}
                                loading={resolvingReviewId === job.id}
                              >
                                <IconStar size={14} /> Leave a review
                              </Button>
                            )
                          ) : (
                            <LinkButton
                              href={`/jobs/${job.id}`}
                              size="sm"
                              variant="ghost"
                            >
                              View job
                            </LinkButton>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            ) : null}
          </>
        }
      >
        {relatedJobs.length > 0 ? (
          <SectionCard
            icon={<IconBriefcase size={18} />}
            title={`You've worked with ${firstName}`}
            description="Leave a review for each completed job so other customers can hire with confidence."
          >
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <span>
                {plural(relatedJobs.length, "job", "jobs")} together
                {reviewableJobs.length > 0
                  ? ` · ${plural(reviewableJobs.length, "review", "reviews")} waiting`
                  : ""}
              </span>
              {reviewableJobs.length > 0 ? (
                <Button
                  size="sm"
                  className="ml-auto"
                  onClick={() => openReview(reviewableJobs[0])}
                  loading={resolvingReviewId === reviewableJobs[0].id}
                >
                  <IconStar size={15} /> Review completed work
                </Button>
              ) : null}
            </div>
          </SectionCard>
        ) : null}

        {data.bio ? (
          <SectionCard icon={<IconUser size={18} />} title="About">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
              {data.bio}
            </p>
          </SectionCard>
        ) : null}

        {/* Services & rates */}
        <SectionCard
          icon={<IconBriefcase size={18} />}
          title="Services & rates"
          description="Typical prices set by the artisan. Agree the final price before work starts."
        >
          {data.services.length > 0 ? (
            <div className="divide-y divide-line">
              {data.services.map((service, index) => (
                <div
                  key={`${service.name}-${index}`}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{service.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {service.category ? `${service.category} · ` : ""}
                      {service.years != null && service.years > 0
                        ? `${service.years} yrs experience`
                        : "Experienced artisan"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-ink">
                      {rateText(service)}
                    </p>
                    {rateUnit(service) ? (
                      <p className="text-xs text-muted">{rateUnit(service)}</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Rates on request"
              message="This artisan hasn't listed service prices yet. Message them to agree a fair rate."
              className="border-0 py-6"
            />
          )}

          {data.baseRate != null &&
          !data.services.some(
            (service) => service.priceMin != null || service.priceMax != null,
          ) ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-control bg-brand-50/60 px-3 py-2.5 text-sm">
              <span className="text-ink-soft">
                {data.baseRateLabel ?? "Typical starting rate"}
              </span>
              <span className="font-semibold text-brand-700">
                From {naira(data.baseRate)}
              </span>
            </div>
          ) : null}
        </SectionCard>

        {/* Portfolio */}
        <SectionCard
          icon={<IconGrid size={18} />}
          title="Portfolio & skills"
          description="Photos of recent work the artisan has shared."
        >
          {data.portfolio.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {data.portfolio.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-control border border-line bg-canvas text-left focus:outline-none focus:ring-2 focus:ring-brand-600/30"
                >
                  {item.mediaType === "VIDEO" ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={item.url}
                      alt={item.title ?? "Portfolio work"}
                      width={480}
                      height={360}
                      unoptimized
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-2.5 pb-2 pt-6 text-xs font-medium text-white">
                    {item.title ??
                      (item.mediaType === "VIDEO" ? "Video" : "Portfolio work")}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No portfolio photos yet"
              message="Ask this artisan for examples of recent work before you book."
              icon={<IconGrid size={28} />}
              className="border-0 py-6"
            />
          )}

          {data.services.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-4">
              {data.services.map((service, index) => (
                <Badge
                  key={`${service.name}-skill-${index}`}
                  className="border border-line bg-canvas text-ink-soft"
                >
                  {service.name}
                </Badge>
              ))}
            </div>
          ) : null}
        </SectionCard>

        {/* Reviews & track record */}
        <SectionCard
          icon={<IconStar size={18} />}
          title="Reviews & track record"
          description={`What customers say after hiring ${firstName}.`}
        >
          <div className="rounded-control bg-brand-50/60 p-3.5 text-sm text-ink-soft">
            <p className="flex items-start gap-2">
              <IconBriefcase size={16} className="mt-0.5 shrink-0 text-brand-600" />
              <span>
                {data.jobsCompleted > 0
                  ? `Completed ${plural(data.jobsCompleted, "job", "jobs")} for customers on Deevi, with ${overallCount > 0 ? plural(overallCount, "review", "reviews") : "no reviews yet"}.`
                  : `New to Deevi — ${overallCount > 0 ? plural(overallCount, "review", "reviews") : "no reviews yet"}.`}
              </span>
            </p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="text-center sm:pr-4 sm:text-left">
              <p className="font-display text-4xl font-bold tracking-tight text-ink">
                {overallRating > 0 ? overallRating.toFixed(1) : "—"}
              </p>
              <Stars value={overallRating} size={15} className="mt-1 justify-center sm:justify-start" />
              <p className="mt-1 text-xs text-muted">
                {overallCount > 0
                  ? plural(overallCount, "review", "reviews")
                  : "No reviews yet"}
              </p>
            </div>

            {distribution && overallCount > 0 ? (
              <div className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = distribution[String(star)] ?? 0;
                  const percent = overallCount
                    ? Math.round((count / overallCount) * 100)
                    : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="w-6 shrink-0 text-right text-muted">
                        {star}★
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                        <div
                          className="h-full rounded-full bg-warn-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-7 shrink-0 text-right text-muted">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="mt-4 border-t border-line pt-1">
            {reviews.length > 0 ? (
              <div className="divide-y divide-line">
                {reviews.map((review) => (
                  <div key={review.id} className="flex gap-3 py-3 last:pb-0">
                    <Avatar
                      src={review.reviewerAvatar}
                      firstName={review.reviewerName}
                      size={36}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <p className="text-sm font-semibold text-ink">
                          {review.reviewerName}
                        </p>
                        <span className="text-xs text-muted">
                          {timeAgo(review.createdAt)}
                        </span>
                      </div>
                      <Stars value={review.rating} size={13} className="mt-0.5" />
                      {review.comment ? (
                        <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink-soft">
                          {review.comment}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No written reviews yet"
                message="Reviews come from customers after a completed Deevi job."
                className="mt-3 border-0 py-6"
              />
            )}
          </div>
        </SectionCard>
      </RailLayout>

      {data.verified ? (
        <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-muted">
          <IconCheck size={14} className="text-brand-600" /> Identity verified by Deevi
        </p>
      ) : null}

      {/* Portfolio lightbox */}
      <Modal
        open={!!lightbox}
        onClose={() => setLightbox(null)}
        title={lightbox?.title ?? "Portfolio"}
        size="lg"
      >
        {lightbox ? (
          <div className="space-y-3">
            {lightbox.mediaType === "VIDEO" ? (
              <video
                src={lightbox.url}
                controls
                autoPlay
                playsInline
                className="h-auto w-full rounded-control bg-ink"
              />
            ) : (
              <Image
                src={lightbox.url}
                alt={lightbox.title ?? "Portfolio work"}
                width={1200}
                height={800}
                unoptimized
                className="h-auto w-full rounded-control object-contain"
              />
            )}
            {lightbox.description ? (
              <p className="text-sm text-ink-soft">{lightbox.description}</p>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Messaging explainer */}
      <Modal
        open={messageHelp}
        onClose={() => setMessageHelp(false)}
        title={`Message ${firstName}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setMessageHelp(false)}>
              Not now
            </Button>
            <Button onClick={() => router.push("/jobs/new")}>Post a job</Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-ink-soft">
          <p>
            Messaging opens once you and {firstName} share a job. Post a job and,
            when {firstName} applies, you can chat directly and agree the details.
          </p>
          <p className="text-xs text-muted">
            This keeps conversations tied to real work and protects both sides.
          </p>
        </div>
      </Modal>

      <ReviewModal
        key={reviewJob?.engagementId ?? "no-review"}
        open={!!reviewJob}
        jobId={reviewJob?.engagementId ?? ""}
        artisanName={data.name}
        onClose={() => setReviewJob(null)}
        onSubmitted={reviewSubmitted}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Small pieces                                */
/* -------------------------------------------------------------------------- */

function HeroStat({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-control bg-brand-50 text-brand-600">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-ink">{value}</p>
        <p className="truncate text-xs text-muted">{label}</p>
        {hint ? <p className="truncate text-[0.6875rem] text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}

function TrustLine({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <IconCheck size={15} className="mt-0.5 shrink-0 text-brand-600" />
      <span>{children}</span>
    </li>
  );
}
