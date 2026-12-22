"use client";

import { useEffect, useState, useCallback } from "react";
import { ButtonLink, Container, ErrorState, LoadingState, PageHeader, Status, TextLink, formatDate, type StatusState } from "@/design/components";

interface BriefStatus {
  id: string;
  name: string;
  status: "QUEUED" | "CLAIMED" | "ACTIVE" | "COMPLETED" | "CANCELLED" | "BLOCKED";
  summary: string;
  preview_url?: string | null;
  completed_at?: string | null;
}

const STATUS: Record<string, { label: string; state: StatusState }> = {
  QUEUED: { label: "Waiting to start", state: "idle" },
  CLAIMED: { label: "Picked up", state: "active" },
  ACTIVE: { label: "Building", state: "active" },
  COMPLETED: { label: "Finished", state: "success" },
  CANCELLED: { label: "Cancelled", state: "idle" },
  BLOCKED: { label: "Stuck, and waiting for a person", state: "danger" },
};

export function StatusTracker({ briefId }: { briefId: string | null }) {
  const [brief, setBrief] = useState<BriefStatus | null>(null);
  const [error, setError] = useState("");
  const [polling, setPolling] = useState(true);

  const fetchStatus = useCallback(async () => {
    if (!briefId) return;

    try {
      const res = await fetch(`/api/aurelix/status?id=${encodeURIComponent(briefId)}`);
      if (!res.ok) {
        throw new Error("Brief not found");
      }
      const data = await res.json();
      setBrief(data);

      // Stop polling if terminal state
      if (data.status === "COMPLETED" || data.status === "CANCELLED") {
        setPolling(false);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch status"
      );
      setPolling(false);
    }
  }, [briefId]);

  useEffect(() => {
    fetchStatus();

    if (!polling) return;

    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus, polling]);

  if (!briefId) {
    return (
      <Container size="text" className="pb-24">
        <PageHeader size="heading" title="Which build?">
          This page needs the link you got after sending a request.
        </PageHeader>
        <ButtonLink href="/aurelix">Send a request</ButtonLink>
      </Container>
    );
  }

  if (error) {
    return (
      <Container size="text" className="pb-24">
        <PageHeader size="heading" title="Build status" />
        <ErrorState title="This build could not be looked up" action={<ButtonLink href="/aurelix" variant="secondary" className="mt-2">Send a new request</ButtonLink>}>
          {error}. The link may be wrong, or the status may not be readable from here.
        </ErrorState>
      </Container>
    );
  }

  if (!brief) {
    return (
      <Container size="text">
        <LoadingState label="Looking up your build" />
      </Container>
    );
  }

  const status = STATUS[brief.status] ?? { label: brief.status, state: "idle" as const };

  return (
    <Container size="text" className="pb-24">
      <PageHeader size="heading" title="Build status" />
      <div className="grid gap-5 rounded-panel border border-contour bg-raised p-6 sm:p-8">
        <Status state={status.state} className="text-lead font-semibold">{status.label}</Status>
        <p className="text-fg-muted">{brief.summary}</p>
        {brief.completed_at && <p className="text-small text-fg-subtle">Finished {formatDate(brief.completed_at.slice(0, 10))}</p>}
        {brief.status === "COMPLETED" && brief.preview_url && (
          <ButtonLink href={brief.preview_url} size="lg" className="justify-self-start">Open the preview</ButtonLink>
        )}
        <p className="font-mono text-meta text-fg-subtle">Build {brief.id}</p>
      </div>
      <div className="mt-6 flex flex-wrap justify-between gap-4 text-small">
        <TextLink href="/aurelix" variant="quiet">Send another request</TextLink>
        {polling && <span className="text-fg-subtle">Checks again every five seconds</span>}
      </div>
    </Container>
  );
}
