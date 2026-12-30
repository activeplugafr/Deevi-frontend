"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { messageFor } from "@/lib/errors";
import { useToast } from "@/components/ui/Toast";
import { Card, Avatar, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Textarea } from "@/components/ui/primitives";
import { Loading, ErrorState } from "@/components/ui/states";
import { BackLink, VerificationBadge } from "@/components/ui/bits";
import { fullName, humanize, dateTime, budgetLabel, areaLabel, verificationTone } from "@/lib/format";
import { IconMapPin } from "@/components/ui/icons";

type VerificationPacket = {
  id: string;
  status: string;
  submitted_at: string | null;
  reviewed_at?: string | null;
  review_notes?: string | null;
  rejection_reason?: string | null;
  snapshot?: {
    bio?: string | null;
    note?: string | null;
    headline?: string | null;
    yearsOfExperience?: number | null;
  } | null;
  artisan?: {
    bio?: string | null;
    headline?: string | null;
    business_name?: string | null;
    years_of_experience?: number | null;
    base_city?: string | null;
    base_state?: string | null;
    avatar_url?: string | null;
  } | null;
  user?: {
    first_name?: string | null;
    last_name?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
  documents: {
    id: string;
    document_type: string;
    original_filename?: string | null;
    status?: string | null;
    review_notes?: string | null;
  }[];
  services: {
    service_id: string;
    price_min?: number | null;
    price_max?: number | null;
    services?: { name: string; slug?: string } | null;
  }[];
  serviceAreas: {
    city?: string | null;
    state?: string | null;
    neighbourhood?: string | null;
    radius_km?: number | null;
  }[];
};

export default function VerificationDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(
    () => adminApi.verificationPacket(id) as Promise<VerificationPacket>,
    [id],
  );
  const [reject, setReject] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  if (loading) return <Loading label="Loading application…" />;
  if (error || !data) return <div><BackLink href="/admin/verification" label="Queue" /><div className="mt-4"><ErrorState error={error} onRetry={reload} /></div></div>;

  const { artisan, user, snapshot } = data;
  const documents = data.documents ?? [];
  const services = data.services ?? [];
  const areas = data.serviceAreas ?? [];
  const status = data.status ?? "PENDING";
  const appId = data.id ?? id;
  const firstName = user?.first_name ?? undefined;
  const lastName = user?.last_name ?? undefined;
  const name = artisan?.business_name || fullName(firstName, lastName, "Artisan");
  const location = [artisan?.base_city, artisan?.base_state].filter(Boolean).join(", ");
  const years = artisan?.years_of_experience ?? snapshot?.yearsOfExperience;
  const bio = artisan?.bio ?? snapshot?.bio;
  const headline = artisan?.headline ?? snapshot?.headline;

  async function review(decision: "APPROVED" | "REJECTED" | "UNDER_REVIEW", rejectionReason?: string) {
    setBusy(decision);
    try {
      await adminApi.reviewApplication(appId, { decision, rejectionReason });
      toast.success(
        decision === "APPROVED" ? "Artisan approved." : decision === "REJECTED" ? "Application rejected." : "Marked under review.",
      );
      reload();
      if (decision === "APPROVED") router.push("/admin/verification");
    } catch (err) {
      toast.error(messageFor(err));
    } finally {
      setBusy(null);
      setReject(false);
    }
  }

  async function openDoc(docId: string) {
    try {
      const { url } = await adminApi.documentUrl(docId);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(messageFor(err));
    }
  }

  return (
    <div>
      <BackLink href="/admin/verification" label="Verification queue" />

      <Card className="mt-3 p-5">
        <div className="flex items-start gap-4">
          <Avatar src={artisan?.avatar_url} firstName={firstName} lastName={lastName} size={60} />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-ink">{name}</h1>
            {headline && <p className="text-sm text-ink-soft">{headline}</p>}
            <p className="mt-1 text-xs text-muted">
              {location || "—"} · submitted {dateTime(data.submitted_at)}
            </p>
          </div>
          <VerificationBadge status={status} />
        </div>
        {bio && <p className="mt-3 whitespace-pre-wrap text-sm text-ink-soft">{bio}</p>}
        {snapshot?.note && <p className="mt-2 text-xs text-muted">Note: {snapshot.note}</p>}
        <div className="mt-3 grid grid-cols-3 gap-3 border-t border-line pt-3 text-center">
          <Stat label="Experience" value={years != null ? `${years} ${years === 1 ? "yr" : "yrs"}` : "—"} />
          <Stat label="Email" value={user?.email ?? "—"} />
          <Stat label="Phone" value={user?.phone ?? "—"} />
        </div>
      </Card>

      {/* Documents */}
      <Card className="mt-4 p-5">
        <h2 className="text-sm font-semibold text-ink">Submitted documents</h2>
        {documents.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {documents.map((d) => {
              const docTone = verificationTone(d.status ?? "PENDING");
              return (
                <li key={d.id} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5">
                  <span className="flex-1 text-sm text-ink">
                    {humanize(d.document_type ?? "Document")}
                    {d.original_filename && <span className="text-muted"> · {d.original_filename}</span>}
                  </span>
                  <Badge className={docTone.className}>{docTone.label}</Badge>
                  <Button variant="secondary" size="sm" onClick={() => openDoc(d.id)}>
                    Open
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No documents were submitted.</p>
        )}
        <p className="mt-2 text-xs text-muted">Documents open in a new tab via a short-lived secure link.</p>
      </Card>

      {/* Services & areas */}
      {(services.length > 0 || areas.length > 0) && (
        <Card className="mt-4 p-5">
          {services.length > 0 && (
            <>
              <h2 className="text-sm font-semibold text-ink">Services</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {services.map((s) => (
                  <Badge key={s.service_id} className="border border-line bg-canvas text-ink-soft">
                    {s.services?.name ?? "Service"}
                    {(s.price_min != null || s.price_max != null) &&
                      ` · ${budgetLabel(s.price_min, s.price_max)}`}
                  </Badge>
                ))}
              </div>
            </>
          )}
          {areas.length > 0 && (
            <>
              <h2 className="mt-4 text-sm font-semibold text-ink">Areas</h2>
              <div className="mt-2 flex flex-wrap gap-2 text-sm text-ink-soft">
                {areas.map((a, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1">
                    <IconMapPin size={13} className="text-muted" />
                    {areaLabel(a.neighbourhood, a.city, a.state)}
                    {a.radius_km != null && <span className="text-muted">· {a.radius_km} km</span>}
                  </span>
                ))}
              </div>
            </>
          )}
        </Card>
      )}

      {/* Review outcome */}
      {(data.review_notes || data.rejection_reason || data.reviewed_at) && (
        <Card className="mt-4 p-5">
          <h2 className="text-sm font-semibold text-ink">Review outcome</h2>
          {data.rejection_reason && (
            <p className="mt-2 text-sm text-danger-600">{data.rejection_reason}</p>
          )}
          {data.review_notes && <p className="mt-2 text-sm text-ink-soft">{data.review_notes}</p>}
          {data.reviewed_at && (
            <p className="mt-2 text-xs text-muted">Reviewed {dateTime(data.reviewed_at)}</p>
          )}
        </Card>
      )}

      {/* Decision bar */}
      {["PENDING", "UNDER_REVIEW"].includes(status) && (
        <div className="sticky bottom-0 mt-4 flex flex-wrap gap-2 border-t border-line bg-surface/95 py-3 backdrop-blur">
          <Button variant="ghost" onClick={() => review("UNDER_REVIEW")} loading={busy === "UNDER_REVIEW"}>
            Put on hold
          </Button>
          <Button variant="danger" className="ml-auto" onClick={() => setReject(true)}>Reject</Button>
          <Button onClick={() => review("APPROVED")} loading={busy === "APPROVED"}>Approve</Button>
        </div>
      )}

      <RejectModal open={reject} onClose={() => setReject(false)} busy={busy === "REJECTED"} onReject={(reason) => review("REJECTED", reason)} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-semibold text-ink">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function RejectModal({ open, onClose, onReject, busy }: { open: boolean; onClose: () => void; onReject: (reason: string) => void; busy: boolean }) {
  const [reason, setReason] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="Reject application"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant="danger" loading={busy} disabled={!reason.trim()} onClick={() => onReject(reason.trim())}>Reject</Button></>}>
      <Field label="Reason (shown to the artisan)" required>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain what needs to change so they can resubmit." className="min-h-[100px]" />
      </Field>
    </Modal>
  );
}
