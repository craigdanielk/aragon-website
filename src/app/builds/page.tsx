import { Container, PageHeader } from "@/design/components";
import { BuildsContent } from "./builds-content";
import { studioSection } from "@/lib/aurelix/section";

export const metadata = {
  title: "Repositories",
  description: "The code behind the work: what is public, what is private, and what each repository does.",
};

export default function BuildsPage() {
  return (
    <Container className="pb-24">
      <PageHeader title="Repositories">
        The code behind the work: mostly the system behind this site, a few things it made, and one product for lawn bowlers. Where the code is
        public there is a link. Where it is not, you will have to take my word for it.
      </PageHeader>
      <div {...studioSection("builds")}>
        <BuildsContent />
      </div>
    </Container>
  );
}
