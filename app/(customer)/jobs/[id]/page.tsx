"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { jobsApi, applicationsApi, messagesApi } from "@/lib/api";
import { useAsync, usePaginated } from "@/lib/hooks";
import { messageFor } from "@/lib/errors";
import { useToast } from "@/components/ui/Toast";
import { Card, Avatar, VerifiedTick } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { Loading, ErrorState, EmptyState, SkeletonList } from "@/components/ui/states";
import { BackLink, JobStatusBadge, UrgencyBadge } from "@/components/ui/bits";
import { RailLayout, SectionCard } from "@/components/ui/patterns";
import { Pagination } from "@/components/ui/Pagination";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ReviewModal } from "@/components/jobs/ReviewModal";
import { ReportModal } from "@/components/shared/ReportModal";
import { ApplicationCard } from "@/components/jobs/ApplicationCard";
import { areaLabel, budgetLabel, dateTime, fullName, humanize, naira } from "@/lib/format";
import { IconMapPin, IconClock, IconChat, IconCheck, IconFlag, IconShield, IconSend } from "@/components/ui/icons";

const OPEN_STATES = ["PUBLISHED", "RECEIVING_APPLICATIONS"];
const ENGAGED_STATES = ["ARTISAN_SELECTED", "ACCEPTED", "IN_PROGRESS"];

export default function CustomerJobDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const { data: job, loading, error, reload } = useAsync(() => jobsApi.get(id), [id]);
 


  const [dialog, setDialog] = useState<null | "cancel" | "complete" | "publish">(null);
  const [review, setReview] = useState(false);
  const [report, setReport] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading) return <Loading label="Loading job…" />;
  if (error || !job) return <div><BackLink href="/jobs" label="My jobs" /><div className="mt-4"><ErrorState error={error} onRetry={reload} /></div></div>;

  const engagement = job.engagement ?? null;
  const engagementId = engagement?.id;


  async function run(fn: () => Promise<unknown>, okMsg: string) {
    setBusy(true);
    try {
      await fn();
      toast.success(okMsg);
      reload();
    } catch (err) {
      toast.error(messageFor(err));
    } finally {
      setBusy(false);
      setDialog(null);
    }
  }

  async function messageArtisan() {
    const artisanId = engagement?.artisan_id;
    if (!engagement || !artisanId) {
      toast.error("The artisan details are incomplete. Refresh the page and try again.");
      return;
    }
    try {
      const convo = await messagesApi.open({ jobPostId: job!.id, artisanId });
      router.push(`/messages/${convo.id}`);
    } catch (err) {
      toast.error(messageFor(err));
    }
  }

  /** Shares the artisan-facing job link so the customer can send it to saved artisans. */
  async function shareJob() {
    if (!job) return;
    const url = `${window.location.origin}/artisan/jobs/${job.id}`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: job.title,
          text: `Can you help with this? ${job.title}`,
          url,
        });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Job link copied — send it to your saved artisans.");
    } catch {
      toast.error("Couldn't copy the link. Try again or copy it from the address bar.");
    }
  }

  const artisanName = (() => {
    const ar = (engagement as Record<string, unknown> | null)?.artisan as Record<string, unknown> | undefined;
    return ar
      ? (ar.business_name as string) || fullName(ar.first_name as string, ar.last_name as string, "your artisan")
      : "your artisan";
  })();

  return (
    <div>
      <BackLink href="/jobs" label="My jobs" />

      <div className="mb-4 mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <JobStatusBadge status={job.status} />
            <UrgencyBadge urgency={job.urgency} />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{job.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {job.service_name ?? "Service"} · Posted {dateTime(job.created_at)}
          </p>
          {OPEN_STATES.includes(job.status) && (
            <Button variant="secondary" size="sm" className="mt-3" onClick={shareJob}>
              <IconSend size={16} /> Share with saved artisans
            </Button>
          )}
        </div>
      </div>

      <RailLayout
        rail={
          <>
            <SectionCard title="Job parameters">
              <dl className="space-y-3 text-sm">
                <Param icon={<IconMapPin size={15} />} label="Location" value={areaLabel(job.neighbourhood, job.city, job.state)} />
                <Param label="Budget" value={budgetLabel(job.budget_min, job.budget_max, job.budget_type)} />
                <Param label="Transport fare" value={String(naira(job.transport_fare))} />
                <Param label="Applications" value={String(job.applications_count)} />
                {job.preferred_start_at && <Param icon={<IconClock size={15} />} label="Preferred start" value={dateTime(job.preferred_start_at)} />}
              </dl>
            </SectionCard>
            <SectionCard icon={<IconShield size={18} />} title="Deevi direct guarantee">
              <ul className="space-y-2 text-sm text-ink-soft">
                {["Identity & background-verified artisans", "No platform cut — you settle directly", "Report a problem any time for follow-up"].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <IconCheck size={16} className="mt-0.5 shrink-0 text-brand-600" />
                    {t}
                  </li>
                ))}
              </ul>
            </SectionCard>
          </>
        }
      >
      {/* Description */}
      <Card className="p-4">
        <h2 className="text-sm font-semibold text-ink">Job details</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">{job.description}</p>
        {job.additional_notes && (
          <>
            <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Additional notes</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink-soft">{job.additional_notes}</p>
          </>
        )}
      </Card>

      {/* Draft actions */}
      {job.status === "DRAFT" && (
        <Card className="mt-4 flex flex-wrap items-center gap-2 p-4">
          <p className="mr-auto text-sm text-muted">This job is a draft — publish it so artisans can apply.</p>
          <Button variant="secondary" size="sm" onClick={() => setDialog("cancel")}>Delete</Button>
          <Button size="sm" onClick={() => run(() => jobsApi.publish(job.id), "Job published.")} loading={busy}>
            Publish job
          </Button>
        </Card>
      )}

      {/* Engagement panel */}
      {engagement && ENGAGED_STATES.includes(job.status) && (
        <Card className="mt-4 p-4">
          <h2 className="text-sm font-semibold text-ink">Your artisan</h2>
          <div className="mt-3 flex items-center gap-3">
            <Avatar
              src={((engagement as Record<string, unknown>).artisan as Record<string, unknown>)?.avatar_url as string}
              firstName={((engagement as Record<string, unknown>).artisan as Record<string, unknown>)?.first_name as string}
              lastName={((engagement as Record<string, unknown>).artisan as Record<string, unknown>)?.last_name as string}
              size={44}
            />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 font-semibold text-ink">{artisanName} <VerifiedTick /></p>
              <p className="text-xs text-muted">
                Agreed: {engagement.agreed_price != null ? naira(engagement.agreed_price) : "negotiable"} · {humanize(String(engagement.status ?? job.status))}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={messageArtisan}>
              <IconChat size={16} /> Message
            </Button>
            <Button size="sm" onClick={() => setDialog("complete")} disabled={!engagementId} className="ml-auto">
              <IconCheck size={16} /> Confirm work complete
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">
            Confirm completion once the work is done and you&apos;re satisfied. You&apos;ll then be able to leave a review.
          </p>
        </Card>
      )}

      {/* Completed */}
      {job.status === "COMPLETED" && (
        <Card className="mt-4 flex flex-wrap items-center gap-2 p-4">
          <div className="mr-auto">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-success-600">
              <IconCheck size={16} /> Job completed
            </p>
            <p className="text-xs text-muted">Thanks for using Deevi. How did it go?</p>
          </div>
          <Button size="sm" onClick={() => setReview(true)}>Review artisan</Button>
        </Card>
      )}

      {/* Applications */}
      {(OPEN_STATES.includes(job.status) || job.applications_count > 0) && job.status !== "DRAFT" && (
        <ApplicationsSection jobId={job.id} jobStatus={job.status} onSelected={reload} />
      )}

      {/* Footer actions */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {!["COMPLETED", "CANCELLED", "DRAFT", "EXPIRED"].includes(job.status) && (
          <Button variant="ghost" size="sm" className="text-danger-600" onClick={() => setDialog("cancel")}>
            Cancel job
          </Button>
        )}
        <Button variant="ghost" size="sm" className="text-muted" onClick={() => setReport(true)}>
          <IconFlag size={16} /> Report a problem
        </Button>

         <Button size="sm" onClick={() => setDialog("complete")} 
        //  disabled={!engagementId} 
         className="ml-auto cursor-pointer">
              <IconCheck size={16} /> Confirm work complete
            </Button>
      </div>
      </RailLayout>

      {/* Dialogs */}
      <ConfirmDialog
        open={dialog === "cancel"}
        onClose={() => setDialog(null)}
        title={job.status === "DRAFT" ? "Delete this draft?" : "Cancel this job?"}
        message={job.status === "DRAFT" ? "This draft will be removed." : "Artisans will be notified the job is no longer available."}
        confirmLabel={job.status === "DRAFT" ? "Delete" : "Cancel job"}
        danger
        withReason={job.status !== "DRAFT"}
        reasonLabel="Reason (optional)"
        onConfirm={(reason) => run(() => jobsApi.cancel(job.id, reason ?? "Cancelled by customer"), "Job cancelled.")}
      />
      <ConfirmDialog
        open={dialog === "complete"}
        onClose={() => setDialog(null)}
        title="Confirm work is complete?"
        message="Only confirm once the artisan has finished and you're satisfied with the work."
        confirmLabel="Yes, it's complete"
        onConfirm={() => run(() => jobsApi.complete(job.id!), "Job marked complete. You can now leave a review.")}
      />
      <ReviewModal
        open={review}
        onClose={() => setReview(false)}
        jobId={engagementId ?? job.id}
        artisanName={artisanName}
        onSubmitted={reload}
      />
      <ReportModal open={report} onClose={() => setReport(false)} context={{ jobPostId: job.id, jobId: engagementId }} />
    </div>
  );
}

function Param({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="flex items-center gap-1.5 text-muted">
        {icon}
        {label}
      </dt>
      <dd className="truncate text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

function ApplicationsSection({
  jobId,
  jobStatus,
  onSelected,
}: {
  jobId: string;
  jobStatus: string;
  onSelected: () => void;
}) {
  const { data, loading, error, reload, page, setPage } = usePaginated(
    (p) => applicationsApi.forJob(jobId, { page: p, limit: 10, sort: "newest" }),
    [jobId],
  );

  function onChanged() {
    reload();
    onSelected();
  }

  return (
    <section className="mt-6">
      <h2 className="mb-3 text-base font-semibold text-ink">
        Applications {data ? `(${data.meta.total})` : ""}
      </h2>
      {loading ? (
        <SkeletonList count={2} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No artisans have applied yet"
          message="We'll show applications here as they come in. Relevant, approved artisans nearby can see your job."
        />
      ) : (
        <div className="space-y-3">
          {data.items.map((a) => (
            <ApplicationCard key={a.id} application={a} jobPostId={jobId} jobStatus={jobStatus} onChanged={onChanged} />
          ))}
          <Pagination meta={data.meta} page={page} onPage={setPage} />
        </div>
      )}
    </section>
  );
}
