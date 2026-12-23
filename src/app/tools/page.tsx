import { Container } from "@/design/components";
import { toolItems } from "@/store/catalogue";
import { toolGroups } from "@/store/tools";
import { CollectionHeader } from "@/store/components/collection-header";
import { ItemGrid } from "@/store/components/item-card";
import { studioSection } from "@/lib/aurelix/section";

export const metadata = {
  title: "Tools",
  description: "The tools, platforms and models the work is made with. Each one lists the projects that use it.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <Container className="pb-20 sm:pb-28">
      <CollectionHeader crest="tools" name="Tools" line="What the work is made with. Open one to see which projects use it." />
      <div {...studioSection("tools")} className="grid gap-12 sm:gap-16">
        {toolGroups.map((g) => (
          <section key={g} className="border-t border-contour pt-4">
            <h2 className="mb-5 text-lead font-semibold tracking-[-0.02em]">{g}</h2>
            <ItemGrid items={toolItems.filter((i) => i.line === g)} columns="small" />
          </section>
        ))}
      </div>
      <p className="mt-12 max-w-[68ch] text-small text-fg-muted">
        Logos belong to their owners. They are here to say what something was built with, not that anyone endorses it.
        Tools whose owners ask for permission first are shown by name.
      </p>
    </Container>
  );
}
