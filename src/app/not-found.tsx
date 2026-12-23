import { ButtonLink, Container, Mon } from "@/design/components";

export default function NotFound() {
  return (
    <Container className="grid items-center gap-10 py-16 lg:grid-cols-[1.3fr_1fr] lg:py-28">
      <div className="grid justify-items-start gap-6">
        <h1 className="max-w-[16ch] text-heading sm:text-display">There is nothing at this address</h1>
        <p className="max-w-[48ch] text-lead text-fg-muted">
          RECON has looked twice. Either the page moved, or the link was wrong to begin with.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg">Go to the store</ButtonLink>
          <ButtonLink href="/search" size="lg" variant="secondary">Search</ButtonLink>
        </div>
      </div>
      <Mon id="recon" className="mx-auto w-48 lg:w-80" />
    </Container>
  );
}
