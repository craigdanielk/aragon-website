import { AgentChip, Container, PageHeader, TextLink } from "@/design/components";
import { WorkflowDiagram } from "../workflow-diagram";
import type { Workflow } from "@/lib/workflows";
import { studioSection } from "@/lib/aurelix/section";

export function WorkflowDetail({ workflow }: { workflow: Workflow }) {
  return (
    <Container className="pb-24">
      <PageHeader title={workflow.name} before={<TextLink href="/workflows" variant="quiet">All workflows</TextLink>}>
        {workflow.summary}
      </PageHeader>
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.1fr]">
        <section {...studioSection("route")}>
          <h2 className="mb-5 text-title">The route</h2>
          <WorkflowDiagram nodes={workflow.diagramNodes} />
        </section>
        <div className="grid content-start gap-12">
          <section {...studioSection("agents")}>
            <h2 className="mb-3 text-title">Who is involved</h2>
            <ul className="divide-y divide-line">
              {workflow.agents.map((a) => (
                <li key={a.name} className="flex flex-wrap items-center justify-between gap-x-4 py-2">
                  <AgentChip slug={a.href.split("/").pop()} name={a.name} />
                  <span className="text-small text-fg-muted">{a.role}</span>
                </li>
              ))}
            </ul>
          </section>
          <section {...studioSection("skills")}>
            <h2 className="mb-3 text-title">Skills it uses</h2>
            <dl className="divide-y divide-line">
              {workflow.skills.map((s) => (
                <div key={s.name} className="py-3">
                  <dt className="font-mono text-small">{s.name}</dt>
                  <dd className="text-small text-fg-muted">{s.description}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </Container>
  );
}
