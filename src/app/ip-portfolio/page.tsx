import type { Metadata } from "next";
import { ButtonLink, Container, EmptyState, PageHeader, Table } from "@/design/components";
import { getPrivateRepos } from "@/lib/repo-tags";

export const metadata: Metadata = {
  title: "IP Portfolio — ARAGON",
  description: "Repositories scored for how useful they might be outside this system.",
  robots: { index: false, follow: false },
};

export const revalidate = 3600;

const SCORES = [
  { key: "uniqueness", label: "Uniqueness" },
  { key: "market_demand", label: "Demand" },
  { key: "build_completeness", label: "Completeness" },
  { key: "system_leverage", label: "Leverage" },
  { key: "revenue_potential", label: "Revenue" },
  { key: "maintenance_cost", label: "Maintenance" },
];

const total = (scores: Record<string, number>) => SCORES.reduce((sum, { key }) => sum + (scores[key] ?? 0), 0);

export default async function IpPortfolioPage() {
  const repos = await getPrivateRepos();

  return (
    <Container className="pb-24">
      <PageHeader title="IP portfolio">
        Repositories scored on six things, each out of ten. The scores are opinions with numbers attached.
      </PageHeader>
      {repos.length > 0 ? (
        <Table
          caption="Repository scores"
          rows={repos}
          rowKey={(r) => r.name}
          columns={[
            { key: "name", header: "Repository", render: (r) => r.name },
            ...SCORES.map(({ key, label }) => ({
              key,
              header: label,
              align: "right" as const,
              hideOnMobile: true,
              render: (r: (typeof repos)[number]) => r.scoreData[key] ?? "–",
            })),
            { key: "total", header: "Total of 60", align: "right", render: (r) => total(r.scoreData) },
          ]}
        />
      ) : (
        <EmptyState
          title="No scores to show"
          action={
            <ButtonLink href="/builds" variant="secondary">
              See what I have built
            </ButtonLink>
          }
        >
          The scores live in a database this page cannot read at the moment.
        </EmptyState>
      )}
    </Container>
  );
}
