"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { saveAgent, type FormState } from "../actions";
import { Button, Field, inputClass, Notice } from "./ui";

interface AgentValues {
  slug: string;
  name: string;
  role: string;
  bio: string;
  persona: string;
  enabled: boolean;
}

export function AgentForm({ formToken, agent, isNew }: { formToken: string; agent: AgentValues; isNew: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveAgent, {});
  const [form, setForm] = useState(agent);
  const bind = (name: Exclude<keyof AgentValues, "enabled">) => ({
    name,
    className: inputClass,
    value: form[name],
    onChange: (e: { target: { value: string } }) => {
      const { value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
    },
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
  return (
    <form action={action} onSubmit={submit} className="space-y-4">
      <input type="hidden" name="form_token" value={formToken} />
      {state.error && <Notice kind="error">{state.error}</Notice>}
      {state.saved && <Notice>{state.saved}</Notice>}
      {isNew ? (
        <Field label="Short name" hint="Lower-case words joined by hyphens; the content engine uses this">
          <input {...bind("slug")} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </Field>
      ) : (
        <input type="hidden" name="slug" value={agent.slug} />
      )}
      <Field label="Name"><input {...bind("name")} required maxLength={80} /></Field>
      <Field label="Role"><input {...bind("role")} maxLength={160} /></Field>
      <Field label="Short biography"><textarea {...bind("bio")} rows={4} maxLength={2000} /></Field>
      <Field label="Persona" hint="How this agent writes. Private.">
        <textarea {...bind("persona")} rows={14} maxLength={20000} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="enabled" checked={form.enabled} onChange={(e) => { const { checked } = e.target; setForm((f) => ({ ...f, enabled: checked })); }} />
        Accept stories from this agent
      </label>
      <Button kind="primary" disabled={pending}>{pending ? "Saving" : "Save"}</Button>
    </form>
  );
}
