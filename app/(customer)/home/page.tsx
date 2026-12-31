"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { catalogueApi, jobsApi } from "@/lib/api";
import { useAsync, useDebounced } from "@/lib/hooks";
import { useAuth } from "@/lib/auth/context";
import { Card, Avatar } from "@/components/ui/primitives";
import { Input } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { JobStatusBadge } from "@/components/ui/bits";
import {
  IconSearch,
  IconChevronRight,
  IconWrench,
  IconScissors,
  IconTruck,
  IconGrid,
  IconMapPin,
  IconStar,
} from "@/components/ui/icons";
import { timeAgo } from "@/lib/format";
import type { CategoryGroup } from "@/lib/types";
import { CategoryGroups } from "@/components/customer/Category";
// Adjust to wherever your hook file lives
import { useGetCustomerArtisans } from "@/features/customers/hooks/useGetCustomerArtisans";

type HomeArtisan = {
  id: string;
  business_name: string | null;
  headline: string | null;
  base_city: string | null;
  rating_average: number;
  rating_count: number;
  users: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  } | null;
};

function getArtisans(response: unknown): HomeArtisan[] {
  if (Array.isArray(response)) return response;
  const page = response as
    | { items?: HomeArtisan[]; data?: HomeArtisan[] }
    | undefined;
  return page?.items ?? page?.data ?? [];
}
import { DiscoverArtisans } from "@/components/customer/DiscoverArtisans";

const GROUP_META: Record<
  CategoryGroup,
  {
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }
> = {
  HOME_REPAIR: { label: "Home & repair", icon: IconWrench },
  PERSONAL: { label: "Personal & beauty", icon: IconScissors },
  MOBILITY: { label: "Moving & delivery", icon: IconTruck },
  GENERAL: { label: "More services", icon: IconGrid },
};

const SEARCH_SUGGESTIONS = [
  "fix leaking pipe",
  "AC gas refill",
  "electrical wiring",
  "solar inverter installation",
  "plumbing repair",
  "furniture assembly",
  "generator service",
  "painting",
  "tiling",
  "CCTV installation",
  "door lock repair",
  "ceiling fan repair",
];

export default function CustomerHome() {
  const { user } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query, 300);

  const { data: tree, loading: treeLoading } = useAsync(
    () => catalogueApi.tree(),
    [],
  );
  const { data: results, loading: searching } = useAsync(
    () =>
      debounced.trim().length >= 2
        ? catalogueApi.services({ q: debounced.trim(), limit: 8 })
        : Promise.resolve(null),
    [debounced],
  );
  const { data: recent } = useAsync(() => jobsApi.mine({ limit: 3 }), []);

  const {
    data: artisansResponse,
    isPending: artisansLoading,
    isError: artisansError,
  } = useGetCustomerArtisans();
  const artisans = getArtisans(artisansResponse).slice(0, 4);
  // const { data: savedArtisans, loading: savedArtisansLoading } = useAsync(
  //   () => customersApi.savedArtisans(),
  //   [],
  // );
  // const { data: tree, loading: treeLoading } = useAsync(() => catalogueApi.tree(), []);

  function goToJob(serviceId: string, serviceName: string) {
    const params = new URLSearchParams({ serviceId, serviceName });
    if (query.trim()) params.set("title", query.trim());
    router.push(`/jobs/new?${params.toString()}`);
  }

  function pickSuggestion(term: string) {
    setQuery(term);
  }

  return (
    <div className="space-y-6">
      <div className="absolute inset-0 -z-10 bg-black/55" />

      {/* Hero prompt */}
      <section
        // className="rounded-2xl bg-brand-600 px-5 py-6 text-white sm:px-7 sm:py-8"
        className="relative isolate overflow-hidden rounded-2xl bg-cover bg-center px-5 py-6 sm:px-7 sm:py-8"
        style={{
          backgroundImage: "url('/banner.jpg')",
        }}
      >
        <div className="absolute inset-0 -z-10 bg-black/55" />
        <h1 className="text-xl font-bold sm:text-2xl text-brand-300">
          Hi{user?.firstName ? `, ${user.firstName}` : "there"} — what service
          do you need today?
        </h1>
        <p className="mt-1 text-sm text-brand-100">
          {/* Describe it in your own words. We&apos;ll match you with the right
          artisans. */}
          Find the right help for every task.
        </p>
        <div className="relative mt-4">
          {/* <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. fix my leaking kitchen pipe"
            aria-label="Describe what you need"
            leftIcon={
              <IconSearch
                size={20}
                // className="pointer-events-none absolut left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
            }
          /> */}
          {/* Search results dropdown */}
          {/* {debounced.trim().length >= 2 ? (
            <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
              {searching ? (
                <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted">
                  <Spinner size={16} /> Searching…
                </div>
              ) : results && results.items.length > 0 ? (
                results.items.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => goToJob(s.id, s.name)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-ink hover:bg-canvas"
                  >
                    <span className="text-sm font-medium">{s.name}</span>
                    <IconChevronRight size={16} className="text-muted" />
                  </button>
                ))
              ) : (
                <div className="px-4 py-3">
                  <p className="text-sm text-ink-soft">
                    No exact match — you can still post it and describe it
                    freely.
                  </p>
                  <Link
                    href="/jobs/new"
                    className="mt-1 inline-block text-sm font-semibold text-brand-600"
                  >
                    Post this job →
                  </Link>
                </div>
              )}
            </div>
          ) : query.trim().length > 0 ? (
            <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
              <div className="px-4 py-3">
                <p className="text-sm text-ink-soft">
                  No exact match — you can still post it and describe it freely.
                </p>
                <Link
                  href="/jobs/new"
                  className="mt-1 inline-block text-sm font-semibold text-brand-600"
                >
                  Post this job →
                </Link>
              </div>
            </div>
          ) : ( */}
          <div className="z-20 mt-2 py-3 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
            <div className="px-4 pb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-3">
                Explore services
              </p>

              {treeLoading ? (
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="skeleton h-9 rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {(tree ?? [])
                    .flatMap((category) =>
                      (category.services ?? []).map((service) => ({
                        id: service.id,
                        name: service.name,
                      })),
                    )
                    .slice(0, 12)
                    .map((service) => (
                      <button
                        key={service.id}
                        onClick={() => goToJob(service.id, service.name)}
                        className="flex items-center  cursor-pointer justify-between gap-2 px-3 py-2 text-sm text-ink hover:bg-canvas transition"
                      >
                        <span>{service.name}</span>
                        <IconChevronRight size={14} className="text-muted" />
                      </button>
                    ))}

                  {(tree ?? []).every(
                    (category) => !category.services?.length,
                  ) && (
                    <p className="col-span-2 text-sm text-muted">
                      No services available yet.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
          {/*  )} */}
        </div>
      </section>

      {/* Discover artisans */}
      <DiscoverArtisans />

      {/* Browse categories */}
      {/* <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">Browse services</h2>
          <LinkButton href="/jobs/new" size="sm" variant="subtle">
            Post a job
          </LinkButton>
        </div>
        {treeLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-24 rounded-xl" />
            ))}
          </div>
        ) : (
          // <div className="space-y-5">
          //   {(Object.keys(GROUP_META) as CategoryGroup[]).map((group) => {
          //     const cats = (tree ?? []).filter((c) => c.group_key === group);
          //     if (cats.length === 0) return null;
          //     const Meta = GROUP_META[group];
          //     return (
          //       <div key={group}>
          //         <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-soft">
          //           <Meta.icon size={18} className="text-brand-600" />
          //           {Meta.label}
          //         </div>
          //         <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          //           {cats.map((cat) => (
          //             <Link
          //               key={cat.id}
          //               href={`/discover/${cat.slug}`}
          //               className="group rounded-xl border border-line bg-surface p-3.5 transition hover:border-brand-200 hover:shadow-sm"
          //             >
          //               <p className="text-sm font-semibold text-ink">{cat.name}</p>
          //               <p className="mt-0.5 line-clamp-1 text-xs text-muted">
          //                 {cat.services?.length ?? 0} service{(cat.services?.length ?? 0) === 1 ? "" : "s"}
          //               </p>
          //             </Link>
          //           ))}
          //         </div>
          //       </div>
          //     );
          //   })}
          // </div>

          <CategoryGroups tree={tree} locationName="Port Harcourt" />
        )}
      </section> */}

      {/* Recent jobs */}
      {recent && recent.items.length > 0 && (
        <section>
          <div className="py-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Your recent jobs
            </h2>
            <Link href="/jobs" className="text-sm font-semibold text-brand-600">
              View all
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            {recent.items.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <Card className="flex items-center justify-between gap-3 p-3.5 transition hover:border-brand-200">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {job.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {job.applications_count} application
                      {job.applications_count === 1 ? "" : "s"} ·{" "}
                      {timeAgo(job.created_at)}
                    </p>
                  </div>
                  <JobStatusBadge status={job.status} />
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Artisans */}
      <section>
        <div className="flex items-center justify-between py-4">
          <h2 className="mb-3 text-base font-semibold text-ink">
            Artisans for you
          </h2>
          {/* <div className="flex justify-center"> */}
          <Link
            href="/artisans"
            className="text-sm font-semibold text-brand-600"
          >
            View all
          </Link>
          {/* </div> */}
        </div>

        {artisansLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-32 rounded-xl" />
            ))}
          </div>
        ) : artisans.length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted">
            {artisansError
              ? "We couldn't load artisans right now."
              : "No artisans available yet."}
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {artisans.map((a) => {
              const personName = [a.users?.first_name, a.users?.last_name]
                .filter(Boolean)
                .join(" ");
              const name = a.business_name || personName || "Artisan";

              return (
                <Link key={a.id} href={`/artisans/${a.id}`}>
                  <Card className="h-full p-3.5 transition hover:border-brand-200 hover:shadow-sm">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={a.users?.avatar_url}
                        firstName={a.users?.first_name ?? name}
                        lastName={a.users?.last_name ?? ""}
                        size={44}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {name}
                        </p>
                        {a.headline && (
                          <p className="truncate text-xs text-muted">
                            {a.headline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
                      <span className="flex min-w-0 items-center gap-1">
                        {a.base_city && (
                          <>
                            <IconMapPin size={12} />
                            <span className="truncate">{a.base_city}</span>
                          </>
                        )}
                      </span>
                      {a.rating_count > 0 ? (
                        <span className="flex items-center gap-1">
                          <IconStar size={12} />{" "}
                          {Number(a.rating_average).toFixed(1)} (
                          {a.rating_count})
                        </span>
                      ) : (
                        <span>New</span>
                      )}
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
