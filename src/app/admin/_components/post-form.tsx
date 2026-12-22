"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { Button, Checkbox, Input, Select, Textarea } from "@/design/components";
import { PILLARS } from "@/lib/types";
import { createPost, savePost, type FormState } from "../actions";
import { Notice, Refusal } from "./ui";

export interface PostFormValues {
  title: string;
  excerpt: string;
  pillar: string;
  tags: string;
  author_type: string;
  agent: string;
  stream: string;
  body: string;
  hero_image: string;
  og_image: string;
  win: boolean;
  post_date: string;
}

interface Props {
  formToken: string;
  values: PostFormValues;
  /** What to start from when it is not the saved version. */
  start?: PostFormValues;
  agents: { slug: string; name: string }[];
  images: { location: string; alt: string }[];
  /** Absent when writing a new post. */
  post?: { id: string; revisionId: string; resetsReview: boolean };
}

const PILLAR_OPTIONS = PILLARS.map((p) => ({ value: p.id, label: p.label }));
const STREAMS = [
  { value: "", label: "None" },
  { value: "technical_blog", label: "Technical blog" },
  { value: "agents_journey", label: "Agent's journey" },
  { value: "debug_solutions", label: "Debug solutions" },
  { value: "industry_analysis", label: "Industry analysis" },
];
const AUTHORS = [
  { value: "craig", label: "Craig" },
  { value: "agent", label: "An agent" },
];

export function PostForm({ formToken, values, start, agents, images, post }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(post ? savePost : createPost, {});
  // Held here so that a refused save never loses what was typed.
  const [form, setForm] = useState(start ?? values);
  const dirty = (Object.keys(values) as (keyof PostFormValues)[]).some((k) => form[k] !== values[k]);

  useEffect(() => {
    if (!dirty || pending) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  const bind = (name: Exclude<keyof PostFormValues, "win">) => ({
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
      {post && <input type="hidden" name="post_id" value={post.id} />}
      {post && <input type="hidden" name="revision_id" value={post.revisionId} />}
      {state.error && <Refusal message={state.error} />}
      {state.saved && !dirty && <Notice>{state.saved}</Notice>}
      {!post && (
        <Input
          label="Address"
          hint="Lower-case words joined by hyphens. It cannot be changed later."
          name="slug"
          required
          minLength={3}
          maxLength={120}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
        />
      )}
      <Input label="Title" {...bind("title")} required maxLength={200} />
      <Textarea label="Excerpt" {...bind("excerpt")} rows={3} maxLength={600} />
      <Textarea
        label="Body"
        hint="Markdown. HTML is shown as text, never run."
        {...bind("body")}
        className="font-mono text-small leading-relaxed"
        rows={28}
        required
        maxLength={200000}
        spellCheck
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Pillar" options={PILLAR_OPTIONS} {...bind("pillar")} />
        <Select label="Stream" options={STREAMS} {...bind("stream")} />
        <Select label="Written by" options={AUTHORS} {...bind("author_type")} />
        {form.author_type === "agent" && (
          <Select
            label="Agent"
            placeholder="Choose an agent"
            options={agents.map((a) => ({ value: a.slug, label: a.name }))}
            {...bind("agent")}
            required
          />
        )}
        <Input label="Tags" hint="Separated by commas" {...bind("tags")} />
        <Input label="Date shown" hint="Leave empty to use the day it is first published" {...bind("post_date")} type="date" />
        <Input label="Main image" hint="A path on this site, or an https address" {...bind("hero_image")} list="known-images" maxLength={500} />
        <Input label="Sharing image" {...bind("og_image")} list="known-images" maxLength={500} />
      </div>
      <datalist id="known-images">
        {images.map((i) => <option key={i.location} value={i.location}>{i.alt}</option>)}
      </datalist>
      <Checkbox
        label="Mark as a win"
        name="win"
        checked={form.win}
        onChange={(e) => { const { checked } = e.target; setForm((f) => ({ ...f, win: checked })); }}
      />
      {post && <Input label="What changed (optional)" name="change_note" maxLength={500} />}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" loading={pending} disabled={!!post && !dirty}>{pending ? "Saving" : post ? "Save new version" : "Create draft"}</Button>
        {post && dirty && (
          <span role="status" className="text-small text-fg-muted">
            Unsaved changes.{post.resetsReview ? " Saving returns this post to review." : ""}
          </span>
        )}
      </div>
    </form>
  );
}
