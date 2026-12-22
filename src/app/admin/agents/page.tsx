import Link from "next/link";
import { listAgents } from "@/lib/aragon/admin-db";
import { requireAdmin } from "@/lib/aragon/session";
import { Desk } from "../_components/desk";
import { buttonClass } from "../_components/ui";

export default async function AgentsPage() {
  const admin = await requireAdmin();
  const agents = await listAgents();
  return (
    <Desk
      admin={admin}
      title="Agents"
      aside={admin.role === "owner" && <Link href="/admin/agents/new" className={buttonClass()}>Add an agent</Link>}
    >
      <ul className="divide-y divide-[var(--border)] text-sm">
        {agents.map((agent) => (
          <li key={agent.slug} className="flex flex-wrap gap-x-4 gap-y-1 py-3">
            {admin.role === "owner" ? (
              <Link href={`/admin/agents/${agent.slug}`} className="w-40 font-medium underline-offset-4 hover:underline">{agent.name}</Link>
            ) : (
              <span className="w-40 font-medium">{agent.name}</span>
            )}
            <span className="min-w-0 flex-1 basis-60 opacity-80">{agent.role}</span>
            <span>{agent.persona ? "Persona written" : "No persona yet"}</span>
            {!agent.enabled && <span>Stories refused</span>}
          </li>
        ))}
      </ul>
    </Desk>
  );
}
