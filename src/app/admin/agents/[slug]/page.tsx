import { notFound } from "next/navigation";
import { Card } from "@/design/components";
import { listAgents } from "@/lib/aragon/admin-db";
import { formToken, requireAdmin } from "@/lib/aragon/session";
import { AgentForm } from "../../_components/agent-form";
import { Desk } from "../../_components/desk";

const BLANK = { slug: "", name: "", role: "", bio: "", persona: "", enabled: true };

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const admin = await requireAdmin("owner");
  const { slug } = await params;
  const isNew = slug === "new";
  const agent = isNew ? BLANK : (await listAgents()).find((a) => a.slug === slug);
  if (!agent) notFound();
  const { name, role, bio, persona, enabled } = agent;
  return (
    <Desk admin={admin} title={isNew ? "Add an agent" : name}>
      <Card className="w-full max-w-2xl max-sm:p-4">
        <AgentForm formToken={formToken(admin.token)} isNew={isNew} agent={{ slug: agent.slug, name, role, bio, persona, enabled }} />
      </Card>
    </Desk>
  );
}
