"use client";

import { useActionState } from "react";
import { Button, Input } from "@/design/components";
import { signIn, type FormState } from "../actions";
import { Refusal } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="grid gap-5">
      {state.error && <Refusal message={state.error} />}
      <Input label="Email" type="email" name="email" autoComplete="username" required maxLength={254} />
      <Input label="Password" type="password" name="password" autoComplete="current-password" required maxLength={200} />
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
