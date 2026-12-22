"use client";

import { useState } from "react";
import {
  Badge, Button, Checkbox, Dialog, EmptyState, ErrorState, FilterButtons, Input, LoadingState, Select, Skeleton,
  Status, Table, Tabs, Textarea, useToast,
} from "@/design/components";

const Row = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="grid gap-x-10 gap-y-4 py-8 lg:grid-cols-[10rem_1fr]">
    <h3 className="font-semibold">{title}</h3>
    <div className="min-w-0">{children}</div>
  </div>
);

const rows = [
  { id: "b-3", name: "Write the release note", agent: "SCRIBE", state: "active" as const, label: "Running", minutes: 4 },
  { id: "b-2", name: "Rename one button", agent: "EXECUTOR", state: "danger" as const, label: "Failed", minutes: 212 },
  { id: "b-1", name: "Check the button exists", agent: "VERIFY", state: "success" as const, label: "Done", minutes: 1 },
];

export function LiveExamples() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "open" | "done">("all");
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const nameError = touched && !name.trim() ? "Give the brief a name." : undefined;

  return (
    <div className="divide-y divide-line">
      <Row title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Save changes</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="quiet">Skip</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="secondary" loading>Saving</Button>
          <Button variant="secondary" disabled>Unavailable</Button>
        </div>
      </Row>
      <Row title="Badges and status">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Badge>Build log</Badge>
          <Badge tone="accent">New</Badge>
          <Badge tone="warning">Beta</Badge>
          <Badge tone="danger">Failed</Badge>
          <Badge tone="info">Draft</Badge>
          <Status state="active">Running</Status>
          <Status state="success">Done</Status>
          <Status state="danger">Stuck</Status>
        </div>
      </Row>
      <Row title="Form fields">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (name.trim()) toast("Nothing was saved. This is a demo.", "success");
          }}
          className="grid max-w-2xl gap-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Brief name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(true)} error={nameError} hint="Say what will be true when it is done." />
            <Select label="Agent" placeholder="Choose one" options={[{ value: "forge", label: "FORGE" }, { value: "sage", label: "SAGE" }]} />
          </div>
          <Textarea label="Notes" optional rows={3} />
          <Checkbox label="Ask me before anything ships" defaultChecked />
          <Button type="submit" variant="secondary" className="justify-self-start">Try the form</Button>
        </form>
      </Row>
      <Row title="Tabs and filters">
        <div className="grid gap-6">
          <Tabs
            label="Example tabs"
            items={[
              { id: "plan", label: "Plan", content: <p className="text-fg-muted">Tabs swap panels in place. Arrow keys work.</p> },
              { id: "log", label: "Log", count: 3, content: <p className="text-fg-muted">Three entries, none of them good news.</p> },
            ]}
          />
          <FilterButtons label="Example filter" value={filter} onChange={setFilter} options={[{ value: "all", label: "All", count: 3 }, { value: "open", label: "Open", count: 2 }, { value: "done", label: "Done", count: 1 }]} />
        </div>
      </Row>
      <Row title="Table">
        <Table
          caption="Example briefs"
          rows={rows.filter((r) => filter === "all" || (filter === "done") === (r.state === "success"))}
          rowKey={(r) => r.id}
          columns={[
            { key: "name", header: "Brief", render: (r) => r.name },
            { key: "agent", header: "Agent", hideOnMobile: true, render: (r) => r.agent },
            { key: "state", header: "Status", render: (r) => <Status state={r.state}>{r.label}</Status> },
            { key: "minutes", header: "Minutes", align: "right", render: (r) => r.minutes },
          ]}
        />
      </Row>
      <Row title="Dialog and toast">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setOpen(true)}>Open a dialog</Button>
          <Button variant="secondary" onClick={() => toast("Post saved as a draft.", "success")}>Show a toast</Button>
          <Button variant="secondary" onClick={() => toast("The post was not saved. Check your connection.", "danger")}>Show an error toast</Button>
        </div>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="Delete this draft?"
          description="It has not been published, so nobody will miss it. It cannot be brought back."
          actions={
            <>
              <Button variant="quiet" onClick={() => setOpen(false)}>Keep it</Button>
              <Button variant="danger" onClick={() => setOpen(false)}>Delete draft</Button>
            </>
          }
        />
      </Row>
      <Row title="Empty, loading, error">
        <div className="grid gap-4 lg:grid-cols-2">
          <EmptyState title="No drafts" action={<Button variant="secondary" size="sm">Start one</Button>}>Either you are up to date or you have not begun.</EmptyState>
          <div className="grid content-start gap-4">
            <ErrorState title="The list did not load">Try again in a minute.</ErrorState>
            <LoadingState label="Loading drafts" className="py-0" />
            <div className="grid gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </div>
      </Row>
    </div>
  );
}
