import { agents } from "@/lib/agents";
import { AgentsContent } from "./agents-content";

export const metadata = {
  title: "Agents",
  description: `Meet the ${agents.length} AI agents in the ARAGON system: what each one does, how it talks, and who it works with.`,
};

export default function AgentsPage() {
  return <AgentsContent agents={agents} />;
}
