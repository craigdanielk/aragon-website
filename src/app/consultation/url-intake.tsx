"use client";

import { useState } from "react";
import type { BusinessIntelligence } from "@/app/api/phase0/extract/route";
import { AgentArms, Button, Container, ErrorState, Input, LoadingState } from "@/design/components";
import { findClientByDomain } from "@/lib/phase0-clients";

interface Props {
  onComplete: (intelligence: BusinessIntelligence) => void;
  onSkip: () => void;
}

export function UrlIntake({ onComplete, onSkip }: Props) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"idle" | "extracting" | "error">("idle");
  const [fieldError, setFieldError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const address = url.trim();
    if (!address) {
      setFieldError("Type your website address, or skip this step.");
      return;
    }
    setFieldError("");

    // Check for a preconfigured client first — skip API extraction entirely
    const preconfigured = findClientByDomain(address);
    if (preconfigured) {
      onComplete(preconfigured.intelligence as BusinessIntelligence);
      return;
    }

    setStatus("extracting");
    try {
      const resp = await fetch("/api/phase0/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: address }),
      });
      if (!resp.ok) throw new Error("Extraction failed");
      const data = await resp.json();
      onComplete(data.intelligence as BusinessIntelligence);
    } catch {
      setStatus("error");
    }
  }

  return (
    <Container className="grid gap-x-16 gap-y-10 pt-12 pb-24 sm:pt-20 lg:grid-cols-[1.25fr_1fr]">
      <div className="grid content-start gap-6">
        <h1 className="max-w-[14ch] text-[2.5rem] leading-none font-[680] tracking-[-0.034em] sm:text-display">Tell me what is slowing you down</h1>
        <p className="max-w-[52ch] text-lead text-fg-muted">
          This is a conversation with an AI that asks the questions I would ask. It ends with a written assessment: what
          it heard, where the gaps are, and what it would do about them.
        </p>
        <p className="max-w-[52ch] text-fg-muted">
          If you save it, it is stored with your email address so I can follow up. You can also download it and never speak to me, which is fine.
        </p>
      </div>

      <div className="rounded-frame bg-raised p-6 shadow-raised sm:p-8 lg:mt-2">
        {status === "extracting" ? (
          <LoadingState label="Reading your website. This can take a little while." />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid gap-5">
            <div className="flex items-center gap-4">
              <AgentArms slug="sage" className="h-12 w-auto" />
              <h2 className="text-title">Start with your website</h2>
            </div>
            <p className="text-fg-muted">SAGE reads it first, so the conversation can skip the part where you explain what you sell.</p>
            {status === "error" && (
              <ErrorState title="That site could not be read">Check the address and try again, or carry on without it.</ErrorState>
            )}
            <Input
              label="Website address"
              inputMode="url"
              autoComplete="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourwebsite.com"
              error={fieldError}
            />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg">Read my website</Button>
              <Button size="lg" variant="quiet" onClick={onSkip}>Skip this step</Button>
            </div>
          </form>
        )}
      </div>
    </Container>
  );
}
