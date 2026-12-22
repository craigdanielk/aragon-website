import Link from "next/link";
import { Mon, cx } from "@/design/components";
import { getAgent } from "@/lib/agents";
import type { DiagramNode } from "@/lib/workflows";

const slugOf = (node: DiagramNode) => (node.type === "agent" ? getAgent(node.label.split(" ")[0].toLowerCase())?.slug : undefined);

const kind: Record<DiagramNode["type"], string> = {
  trigger: "Starts with",
  agent: "",
  process: "Step",
  output: "Produces",
};

/** The path of one piece of work, top to bottom. Crests are agents, diamonds are what happens in between. */
export function WorkflowDiagram({ nodes }: { nodes: DiagramNode[] }) {
  return (
    <ol className="rounded-panel border border-contour bg-raised p-6 sm:p-8">
      {nodes.map((node, i) => {
        const slug = slugOf(node);
        return (
          <li key={node.id} className="relative grid grid-cols-[2.625rem_1fr] gap-x-5 pb-8 last:pb-0">
            {i < nodes.length - 1 && <span className="absolute top-0 bottom-0 left-[1.25rem] w-px bg-contour" aria-hidden="true" />}
            <span className="relative grid place-items-center self-center bg-raised py-1">
              {slug ? (
                <Mon id={slug} className="size-[2.625rem]" />
              ) : (
                <span className={cx("size-3.5 rotate-45", node.type === "process" ? "bg-fg-subtle" : "bg-accent")} aria-hidden="true" />
              )}
            </span>
            <p className="flex flex-wrap items-baseline gap-x-3 self-center">
              {slug ? (
                <Link href={`/agents/${slug}`} className="text-lead font-semibold underline-offset-4 hover:underline">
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
