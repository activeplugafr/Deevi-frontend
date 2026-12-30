"use client";

import { useState } from "react";
import Link from "next/link";
import { adminApi } from "@/lib/api";
import { usePaginated } from "@/lib/hooks";
import { Card, Avatar } from "@/components/ui/primitives";
import { PageHeader, VerificationBadge } from "@/components/ui/bits";
import { AdminList, pick } from "@/components/admin/AdminList";
import { fullName, timeAgo } from "@/lib/format";
import { IconChevronRight } from "@/components/ui/icons";

const TABS = [
  { value: "PENDING", label: "Pending" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

type VerificationItem = {
  id: string;
  status: string;
  submitted_at: string | null;
  created_at: string;
  artisan_profiles?: {
    business_name: string | null;
    base_city: string | null;
    users?: {
      first_name: string | null;
      last_name: string | null;
    } | null;
  } | null;
};

export default function VerificationQueue() {
  const [tab, setTab] = useState("PENDING");
  const state = usePaginated(
    (p) => adminApi.verificationQueue({ page: p, limit: 15, status: tab }),
    [tab],
  );

  return (
    <div>
      <PageHeader
        title="Artisan verification"
        subtitle="Review and approve artisans joining the marketplace."
      />
      <AdminList
        state={state}
        page={state.page}
        onPage={state.setPage}
        tabs={TABS}
        tab={tab}
        onTab={setTab}
        emptyTitle="Nothing in this queue"
        emptyMessage="Applications with this status will appear here."
        renderRow={(item) => {
          const r = item as VerificationItem;
          const profile = r.artisan_profiles;
          const user = profile?.users;
          const firstName = user?.first_name ?? undefined;
          const lastName = user?.last_name ?? undefined;

          return (
            <Link
              key={r.id}
              href={`/admin/verification/${r.id}`}
              className="block"
            >
              <Card className="flex items-center gap-3 p-3.5 transition hover:border-brand-200">
                <Avatar firstName={firstName} lastName={lastName} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">
                    {profile?.business_name ||
                      fullName(firstName, lastName, "Artisan")}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {profile?.base_city ?? "—"} · submitted{" "}
                    {timeAgo(r.submitted_at ?? r.created_at)}
                  </p>
                </div>
                <VerificationBadge status={r.status} />
                <IconChevronRight size={18} className="text-muted" />
              </Card>
            </Link>
          );
        }}
      />
    </div>
  );
}
