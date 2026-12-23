import { cx } from "@/design/components/cx";
import toolColors from "@/design/tokens/tool-colors.json";
import { TOOLS, type Tool, type ToolId } from "../tools";

const colours = toolColors as Partial<Record<ToolId, string>>;
/** Marks published in black turn to paper in the dark theme, as their owners' guides ask. */
const nearBlack = (hex: string) => [1, 3, 5].every((i) => parseInt(hex.slice(i, i + 2), 16) < 60);

/**
 * A tool's official mark. Decorative unless `label` is set, because the name is usually beside it.
 * Tools with no mark we may use are set as text.
 */
export function ToolMark({ id, colour, label, className }: { id: ToolId; colour?: boolean; label?: boolean; className?: string }) {
  const tool: Tool = TOOLS[id];
  const a11y = label ? { role: "img", "aria-label": tool.name } : { "aria-hidden": true as const };
  if (tool.icon) {
    const hex = colours[id];
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cx("shrink-0", className)} style={colour && hex && !nearBlack(hex) ? { color: hex } : undefined} {...a11y}>
        <use href={`/logos/tools.svg#${id}`} />
      </svg>
    );
  }
  if (tool.file) {
    // eslint-disable-next-line @next/next/no-img-element -- a small vendor SVG, used as published
    return <img src={tool.file} alt={label ? tool.name : ""} className={cx("shrink-0 scale-125 object-contain", className)} loading="lazy" />;
  }
  return null;
}

/** A row of marks for a card: as many as fit on one line, then how many more there are. */
export function ToolRow({ tools, max = 6, says = "Built with" }: { tools: ToolId[]; max?: number; says?: string }) {
  const marked = tools.filter((id) => (TOOLS[id] as Tool).icon || (TOOLS[id] as Tool).file);
  const shown = marked.slice(0, max);
  const rest = tools.length - shown.length;
  return (
    <span className="flex items-center gap-2.5 text-fg">
      <span className="sr-only">{says} {tools.map((id) => TOOLS[id].name).join(", ")}</span>
      {shown.map((id) => (
        <ToolMark key={id} id={id} className="size-4" />
      ))}
      {rest > 0 && <span aria-hidden="true" className="text-meta tabular-nums text-fg-subtle">+{rest}</span>}
    </span>
  );
}
