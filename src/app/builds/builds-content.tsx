"use client";

import { useState } from "react";
import { FilterButtons, TextLink } from "@/design/components";
import { portfolioRepos, categoryLabels, type PortfolioRepo } from "@/lib/portfolio";

type Filter = PortfolioRepo["category"] | "all";

const categories = Object.keys(categoryLabels) as PortfolioRepo["category"][];

export function BuildsContent() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? portfolioRepos : portfolioRepos.filter((r) => r.category === filter);

  return (
    <>
      <FilterButtons<Filter>
        label="Filter builds by type"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "Everything", count: portfolioRepos.length },
          ...categories.map((c) => ({ value: c, label: categoryLabels[c], count: portfolioRepos.filter((r) => r.category === c).length })),
        ]}
      />
      <ul className="mt-6 divide-y divide-line" aria-live="polite">
        {shown.map((repo) => (
          <li key={repo.name} className="grid gap-x-12 gap-y-2 py-7 lg:grid-cols-[17rem_1fr_9rem]">
            <div>
              <h2 className="text-title">{repo.name}</h2>
              <p className="mt-1 text-small text-fg-subtle">{categoryLabels[repo.category]}</p>
            </div>
            <div className="grid content-start gap-2">
              <p className="max-w-[62ch] text-fg-muted">{repo.description}</p>
              <p className="text-small text-fg-subtle">{repo.techStack.join(", ")}</p>
            </div>
            <div className="flex gap-5 text-small lg:justify-end">
              {repo.url && <TextLink href={repo.url} variant="standalone">Live site</TextLink>}
              {repo.github ? <TextLink href={repo.github} variant="standalone">Source</TextLink> : <span className="text-fg-subtle">Private code</span>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
