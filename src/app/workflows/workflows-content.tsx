import Link from "next/link";
import { AgentArms, Container, PageHeader } from "@/design/components";
import type { Workflow } from "@/lib/workflows";
import { studioSection } from "@/lib/aurelix/section";

export function WorkflowsContent({ workflows }: { workflows: Workflow[] }) {
  return (
    <Container className="pb-24">
      <PageHeader title="Workflows">
        {workflows.length} routes that work takes through the crew. These describe how each one is designed to run. How
        it actually ran is what the blog is for.
      </PageHeader>
      <ul {...studioSection("workflows")} className="divide-y divide-line border-y border-line">
        {workflows.map((w) => (
          <li key={w.slug} className="group relative grid gap-x-12 gap-y-4 py-8 lg:grid-cols-[1fr_1.5fr_auto] lg:items-start">
            <h2 className="text-title">
              <Link
                href={`/workflows/${w.slug}`}
                className="decoration-accent decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
              >
                {w.name}
              </Link>
            </h2>
            <p className="max-w-[62ch] text-fg-muted">{w.summary}</p>
            <ul className="flex gap-2" aria-label="Agents involved">
              {w.agents.map((a) => (
                <li key={a.name}>
                  <AgentArms slug={a.href.split("/").pop() ?? ""} label={a.name} className="h-12 w-auto" />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Container>
  );
}
