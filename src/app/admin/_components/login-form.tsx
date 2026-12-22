"use client";

import { useActionState } from "react";
import { signIn, type FormState } from "../actions";
import { Button, Field, inputClass, Notice } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="space-y-4">
      {state.error && <Notice kind="error">{state.error}</Notice>}
      <Field label="Email">
        <input className={inputClass} type="email" name="email" autoComplete="username" required maxLength={254} />
      </Field>
      <Field label="Password">
        <input className={inputClass} type="password" name="password" autoComplete="current-password" required maxLength={200} />
      </Field>
      <Button kind="primary" className="w-full" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
