"use client";

import { useActionState } from "react";
import { Button, Input, Select } from "@/design/components";
import { addMedia, type FormState } from "../actions";
import { Notice, Refusal } from "./ui";

const KINDS = [
  { value: "hero", label: "Main image" },
  { value: "og", label: "Sharing image" },
  { value: "inline", label: "Inside a post" },
  { value: "avatar", label: "Agent portrait" },
];

export function MediaForm({ formToken }: { formToken: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addMedia, {});
  return (
    <form action={action} className="grid justify-items-start gap-5 *:w-full">
      <input type="hidden" name="form_token" value={formToken} />
      {state.error && <Refusal message={state.error} />}
      {state.saved && <Notice>{state.saved}</Notice>}
      <Input label="Address" hint="A path on this site such as /images/blog/name.png, or an https address" name="location" required maxLength={500} />
      <Input label="Description" hint="What the image shows, for people who cannot see it" name="alt" required maxLength={300} />
      <Select label="Used for" name="kind" defaultValue="hero" options={KINDS} />
      <Button type="submit" loading={pending} className="sm:w-auto">{pending ? "Saving" : "Add image"}</Button>
    </form>
  );
}
