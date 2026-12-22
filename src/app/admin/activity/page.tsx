import { Card, TextLink } from "@/design/components";
import { listAudit } from "@/lib/aragon/admin-db";
import { requireAdmin } from "@/lib/aragon/session";
import { Desk } from "../_components/desk";
import { When } from "../_components/ui";

const ACTIONS: Record<string, string> = {
  signed_in: "signed in", admin_user_set: "set up an account", created: "created a post", edited: "saved a new version",
  imported: "imported a post", submit: "sent a post to review", approve: "approved a version", send_back: "sent a post back",
  publish: "published a post", unpublish: "unpublished a post", archive: "archived a post", restore: "restored a post",
  agent_saved: "changed an agent", media_saved: "saved an image",
};

export default async function ActivityPage() {
  const admin = await requireAdmin();
  const entries = await listAudit();
  return (
    <Desk admin={admin} title="Activity">
      <Card as="ol" padding="none" className="divide-y divide-line px-4 text-small sm:px-6">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-wrap gap-x-4 gap-y-1 py-3">
            <span className="w-52 text-fg-subtle"><When at={entry.at} /></span>
            <span>{entry.actor_name} {ACTIONS[entry.action] ?? entry.action}</span>
            {entry.post_id && <TextLink href={`/admin/posts/${entry.post_id}`}>Open post</TextLink>}
            {typeof entry.detail.note === "string" && <span className="basis-full text-fg-muted">{entry.detail.note}</span>}
          </li>
        ))}
      </Card>
    </Desk>
  );
}
