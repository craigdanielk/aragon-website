import { AgentPortrait, ButtonLink, Container } from "@/design/components";

export default function NotFound() {
  return (
    <Container className="grid items-end gap-10 pt-16 lg:grid-cols-[1.3fr_1fr] lg:pt-24">
      <div className="grid justify-items-start gap-6 lg:pb-24">
        <h1 className="max-w-[16ch] text-[2.5rem] leading-none font-[680] tracking-[-0.034em] sm:text-display">There is nothing at this address</h1>
        <p className="max-w-[48ch] text-lead text-fg-muted">
          RECON has looked twice. Either the page moved, or the link was wrong to begin with.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg">Go to the front page</ButtonLink>
          <ButtonLink href="/blog" size="lg" variant="secondary">Read the writing</ButtonLink>
        </div>
      </div>
      <AgentPortrait slug="recon" className="mx-auto w-full max-w-80 lg:max-w-none" />
    </Container>
  );
}
