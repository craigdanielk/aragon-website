"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { createPost, savePost, type FormState } from "../actions";
import { Button, Field, inputClass, Notice } from "./ui";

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

const PILLARS = [
  ["build-log", "Build log"], ["pattern-library", "Pattern library"], ["cost-breakdown", "Cost breakdown"],
  ["tool-autopsy", "Tool autopsy"], ["reference-stack", "Reference stack"], ["operations", "Operations"],
  ["market-context", "Market context"],
];
const STREAMS = [
  ["", "None"], ["technical_blog", "Technical blog"], ["agents_journey", "Agent's journey"],
  ["debug_solutions", "Debug solutions"], ["industry_analysis", "Industry analysis"],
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
  const options = (list: string[][]) => list.map(([value, label]) => <option key={value} value={value}>{label}</option>);

  return (
    <form action={action} onSubmit={submit} className="space-y-4">
      <input type="hidden" name="form_token" value={formToken} />
      {post && <input type="hidden" name="post_id" value={post.id} />}
      {post && <input type="hidden" name="revision_id" value={post.revisionId} />}
      {state.error && <Notice kind="error">{state.error}</Notice>}
      {state.saved && !dirty && <Notice>{state.saved}</Notice>}
      {!post && (
        <Field label="Address" hint="Lower-case words joined by hyphens. It cannot be changed later.">
          <input className={inputClass} name="slug" required minLength={3} maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
        </Field>
      )}
      <Field label="Title"><input {...bind("title")} required maxLength={200} /></Field>
      <Field label="Excerpt"><textarea {...bind("excerpt")} rows={3} maxLength={600} /></Field>
      <Field label="Body" hint="Markdown. HTML is shown as text, never run.">
        <textarea {...bind("body")} className={`${inputClass} font-mono leading-relaxed`} rows={28} required maxLength={200000} spellCheck />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pillar"><select {...bind("pillar")}>{options(PILLARS)}</select></Field>
        <Field label="Stream"><select {...bind("stream")}>{options(STREAMS)}</select></Field>
        <Field label="Written by">
          <select {...bind("author_type")}>{options([["craig", "Craig"], ["agent", "An agent"]])}</select>
        </Field>
        {form.author_type === "agent" && (
          <Field label="Agent">
            <select {...bind("agent")} required>
              {options([["", "Choose an agent"], ...agents.map((a) => [a.slug, a.name])])}
            </select>
          </Field>
        )}
        <Field label="Tags" hint="Separated by commas"><input {...bind("tags")} /></Field>
        <Field label="Date shown" hint="Leave empty to use the day it is first published"><input {...bind("post_date")} type="date" /></Field>
        <Field label="Main image" hint="A path on this site, or an https address"><input {...bind("hero_image")} list="known-images" maxLength={500} /></Field>
        <Field label="Sharing image"><input {...bind("og_image")} list="known-images" maxLength={500} /></Field>
      </div>
      <datalist id="known-images">
        {images.map((i) => <option key={i.location} value={i.location}>{i.alt}</option>)}
      </datalist>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="win" checked={form.win} onChange={(e) => { const { checked } = e.target; setForm((f) => ({ ...f, win: checked })); }} />
        Mark as a win
      </label>
      {post && (
        <Field label="What changed (optional)"><input className={inputClass} name="change_note" maxLength={500} /></Field>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <Button kind="primary" disabled={pending || (!!post && !dirty)}>{pending ? "Saving" : post ? "Save new version" : "Create draft"}</Button>
        {post && dirty && (
          <span role="status" className="text-sm">
            Unsaved changes.{post.resetsReview ? " Saving returns this post to review." : ""}
          </span>
        )}
      </div>
    </form>
  );
}
