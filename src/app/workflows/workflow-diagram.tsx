import Link from "next/link";
import { AgentArms, cx } from "@/design/components";
import { getAgent } from "@/lib/agents";
import type { DiagramNode } from "@/lib/workflows";

const slugOf = (node: DiagramNode) => (node.type === "agent" ? getAgent(node.label.split(" ")[0].toLowerCase())?.slug : undefined);

const kind: Record<DiagramNode["type"], string> = {
  trigger: "Starts with",
  agent: "",
  process: "Step",
  output: "Produces",
};

/** The path of one piece of work, top to bottom. Shields are agents, squares are what happens in between. */
export function WorkflowDiagram({ nodes }: { nodes: DiagramNode[] }) {
  return (
    <ol className="rounded-panel bg-raised p-6 shadow-raised sm:p-8">
      {nodes.map((node, i) => {
        const slug = slugOf(node);
        return (
          <li key={node.id} data-agent={slug} className="relative grid grid-cols-[2.625rem_1fr] gap-x-5 pb-8 last:pb-0">
            {i < nodes.length - 1 && <span className="absolute top-0 bottom-0 left-[1.25rem] w-0.5 bg-line-strong" aria-hidden="true" />}
            <span className="relative grid place-items-center self-center bg-raised py-1">
              {slug ? (
                <AgentArms slug={slug} className="h-11 w-auto" />
              ) : (
                <span className={cx("size-3.5 rotate-45", node.type === "process" ? "bg-fg-subtle" : "bg-accent")} aria-hidden="true" />
              )}
            </span>
            <p className="flex flex-wrap items-baseline gap-x-3 self-center">
              {slug ? (
                <Link href={`/agents/${slug}`} className="text-lead font-semibold text-agent underline-offset-4 hover:underline">
                  {node.label}
                </Link>
              ) : (
                <span className={node.type === "process" ? "text-body" : "text-lead font-semibold"}>
                  <span className="sr-only">{kind[node.type]}: </span>
                  {node.label}
                </span>
              )}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
