import { redirect } from "next/navigation";
import { Card, Container } from "@/design/components";
import { adminState } from "@/lib/aragon/session";
import { LoginForm } from "../_components/login-form";
import { Refusal } from "../_components/ui";

export default async function LoginPage() {
  const current = await adminState();
  if (current.state === "in") redirect("/admin");
  return (
    <Container className="grid justify-items-center py-14 sm:py-24">
      <Card padding="lg" className="w-full max-w-md">
        <h1 className="mb-6 text-title">Review desk</h1>
        {current.state === "closed" ? (
          <Refusal message={`The review desk is closed. ${current.reason}`} />
        ) : (
          <LoginForm />
        )}
      </Card>
    </Container>
  );
}
