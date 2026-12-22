import { ButtonLink, Card, TextLink } from "@/design/components";
import { listAgents } from "@/lib/aragon/admin-db";
import { requireAdmin } from "@/lib/aragon/session";
import { Desk } from "../_components/desk";

export default async function AgentsPage() {
  const admin = await requireAdmin();
  const agents = await listAgents();
  return (
    <Desk
      admin={admin}
      title="Agents"
      aside={admin.role === "owner" && <ButtonLink href="/admin/agents/new" variant="secondary">Add an agent</ButtonLink>}
    >
      <Card as="ul" padding="none" className="divide-y divide-line px-4 text-small sm:px-6">
        {agents.map((agent) => (
          <li key={agent.slug} className="flex flex-wrap gap-x-4 gap-y-1 py-3">
            {admin.role === "owner" ? (
              <TextLink href={`/admin/agents/${agent.slug}`} variant="standalone" className="w-40">{agent.name}</TextLink>
            ) : (
              <span className="w-40 font-medium">{agent.name}</span>
            )}
            <span className="min-w-0 flex-1 basis-60">{agent.role}</span>
            <span className="text-fg-subtle">{agent.persona ? "Persona written" : "No persona yet"}</span>
            {!agent.enabled && <span className="text-warning">Stories refused</span>}
          </li>
        ))}
      </Card>
    </Desk>
  );
}
