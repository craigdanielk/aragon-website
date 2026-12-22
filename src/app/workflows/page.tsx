import { workflows } from "@/lib/workflows";
import { WorkflowsContent } from "./workflows-content";

export const metadata = {
  title: "Workflows",
  description:
    "How work moves between the agents in the ARAGON system: who picks it up, what happens to it, and what comes out.",
};

export default function WorkflowsPage() {
  return <WorkflowsContent workflows={workflows} />;
}
