import type { Revision } from "@/lib/aragon/admin-db";
import { diffLines } from "@/lib/aragon/diff";

const FIELDS: [keyof Revision, string][] = [
  ["title", "Title"], ["excerpt", "Excerpt"], ["pillar", "Pillar"], ["tags", "Tags"], ["author_type", "Written by"],
  ["agent_slug", "Agent"], ["stream", "Stream"], ["post_date", "Date shown"], ["hero_image", "Main image"],
  ["og_image", "Sharing image"], ["win", "Win"],
];
const TONE = {
  added: "bg-success-soft",
  removed: "bg-danger-soft",
  same: "",
  skipped: "text-fg-subtle italic",
};
const MARK = { added: "+", removed: "-", same: " ", skipped: " " };
const SAY = { added: "Added: ", removed: "Removed: ", same: "", skipped: "" };

const show = (value: Revision[keyof Revision]) => (Array.isArray(value) ? value.join(", ") : String(value ?? "")) || "(empty)";

export function Changes({ from, to }: { from: Revision; to: Revision }) {
  const fields = FIELDS.filter(([key]) => show(from[key]) !== show(to[key]));
  const sameBody = from.body === to.body;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 text-small">
      {fields.map(([key, label]) => (
        <div key={key}>
          <h3 className="font-medium">{label}</h3>
          <p className={`${TONE.removed} px-2 py-1 break-words`}><span className="sr-only">Was: </span>{show(from[key])}</p>
          <p className={`${TONE.added} px-2 py-1 break-words`}><span className="sr-only">Now: </span>{show(to[key])}</p>
        </div>
      ))}
      {sameBody ? (
        <p>The body is the same in both versions.</p>
      ) : (
        <div>
          <h3 className="mb-1 font-medium">Body</h3>
          <div className="overflow-hidden rounded-control border border-line py-1 font-mono text-meta leading-relaxed">
            {diffLines(from.body, to.body).map((line, n) => (
              <div key={n} className={`flex gap-2 px-2 ${TONE[line.kind]}`}>
                <span aria-hidden className="select-none">{MARK[line.kind]}</span>
                <span className="min-w-0 whitespace-pre-wrap break-words"><span className="sr-only">{SAY[line.kind]}</span>{line.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
