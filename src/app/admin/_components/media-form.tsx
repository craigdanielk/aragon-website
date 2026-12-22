"use client";

import { useActionState } from "react";
import { addMedia, type FormState } from "../actions";
import { Button, Field, inputClass, Notice } from "./ui";

export function MediaForm({ formToken }: { formToken: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addMedia, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="form_token" value={formToken} />
      {state.error && <Notice kind="error">{state.error}</Notice>}
      {state.saved && <Notice>{state.saved}</Notice>}
      <Field label="Address" hint="A path on this site such as /images/blog/name.png, or an https address">
        <input className={inputClass} name="location" required maxLength={500} />
      </Field>
      <Field label="Description" hint="What the image shows, for people who cannot see it">
        <input className={inputClass} name="alt" required maxLength={300} />
      </Field>
      <Field label="Used for">
        <select className={inputClass} name="kind" defaultValue="hero">
          <option value="hero">Main image</option>
          <option value="og">Sharing image</option>
          <option value="inline">Inside a post</option>
          <option value="avatar">Agent portrait</option>
        </select>
      </Field>
      <Button kind="primary" disabled={pending}>{pending ? "Saving" : "Add image"}</Button>
    </form>
  );
}
