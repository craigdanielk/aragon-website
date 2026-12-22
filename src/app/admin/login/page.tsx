import { redirect } from "next/navigation";
import { adminState } from "@/lib/aragon/session";
import { LoginForm } from "../_components/login-form";
import { Notice } from "../_components/ui";

export default async function LoginPage() {
  const current = await adminState();
  if (current.state === "in") redirect("/admin");
  return (
    <div className="mx-auto max-w-sm px-6 py-20">
      <h1 className="mb-6 text-2xl font-semibold">Review desk</h1>
      {current.state === "closed" ? (
        <Notice kind="error">The review desk is closed. {current.reason}</Notice>
      ) : (
        <LoginForm />
      )}
    </div>
  );
}
