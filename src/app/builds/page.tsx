import { Container, PageHeader } from "@/design/components";
import { BuildsContent } from "./builds-content";

export const metadata = {
  title: "What I've Built",
  description: "Portfolio of AI agents, automation systems, and products built by Craig.",
};

export default function BuildsPage() {
  return (
    <Container className="pb-24">
      <PageHeader title="What I've built">
        Mostly the system behind this site, a few things it made, and one product for lawn bowlers. Where the code is
        public there is a link. Where it is not, you will have to take my word for it.
      </PageHeader>
      <div data-aurelix-section-key="builds">
        <BuildsContent />
      </div>
    </Container>
  );
}
