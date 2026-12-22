"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button, Checkbox, Input, Textarea } from "@/design/components";
import { saveAgent, type FormState } from "../actions";
import { Notice, Refusal } from "./ui";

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
    <form action={action} onSubmit={submit} className="grid gap-5">
      <input type="hidden" name="form_token" value={formToken} />
      {state.error && <Refusal message={state.error} />}
      {state.saved && <Notice>{state.saved}</Notice>}
      {isNew ? (
        <Input
          label="Short name"
          hint="Lower-case words joined by hyphens; the content engine uses this"
          {...bind("slug")}
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
        />
      ) : (
        <input type="hidden" name="slug" value={agent.slug} />
      )}
      <Input label="Name" {...bind("name")} required maxLength={80} />
      <Input label="Role" {...bind("role")} maxLength={160} />
      <Textarea label="Short biography" {...bind("bio")} rows={4} maxLength={2000} />
      <Textarea label="Persona" hint="How this agent writes. Private." {...bind("persona")} rows={14} maxLength={20000} />
      <Checkbox
        label="Accept stories from this agent"
        name="enabled"
        checked={form.enabled}
        onChange={(e) => { const { checked } = e.target; setForm((f) => ({ ...f, enabled: checked })); }}
      />
      <Button type="submit" loading={pending} className="justify-self-start">{pending ? "Saving" : "Save"}</Button>
    </form>
  );
}
