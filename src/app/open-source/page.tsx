import type { Metadata } from "next";
import { Container, EmptyState, PageHeader, TextLink } from "@/design/components";
import { getPublicRepos } from "@/lib/repo-tags";
import { GITHUB_URL } from "@/lib/site";
import { studioSection } from "@/lib/aurelix/section";

export const metadata: Metadata = {
  title: "Open Source — ARAGON",
  description: "Public repositories by Craig Kunte. AI infrastructure, automation pipelines, and developer tools.",
};

export const revalidate = 3600; // Refresh from Supabase hourly

export default async function OpenSourcePage() {
  const repos = await getPublicRepos();
  const unlicensed = repos.filter((r) => !r.license).length;

  return (
    <Container className="pb-24">
      <PageHeader title="Open source">
        The parts of the system you can read yourself.
        {unlicensed > 0 && ` ${unlicensed === repos.length ? "None of these has" : `${unlicensed} of these do not have`} a licence listed yet, so please ask before you reuse the code.`}
      </PageHeader>
      <div {...studioSection("repositories")}>
        {repos.length > 0 ? (
          <ul className="divide-y divide-line border-y border-line">
            {repos.map((repo) => (
              <li key={repo.name} className="grid gap-x-12 gap-y-2 py-7 lg:grid-cols-[17rem_1fr_9rem]">
                <h2 className="text-title">{repo.name}</h2>
                <div className="grid content-start gap-2">
                  <p className="max-w-[62ch] text-fg-muted">{repo.description}</p>
                  <p className="text-small text-fg-subtle">{[repo.language, repo.license, repo.stars > 0 && `${repo.stars} stars`].filter(Boolean).join(", ")}</p>
                </div>
                {repo.githubUrl && (
                  <TextLink href={repo.githubUrl} variant="standalone" className="text-small lg:text-right">
                    View on GitHub
                  </TextLink>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Nothing listed right now">
            <TextLink href={GITHUB_URL}>GitHub</TextLink> has whatever is public today.
          </EmptyState>
        )}
      </div>
    </Container>
  );
}
