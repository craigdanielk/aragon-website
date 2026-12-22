"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Checkbox, Container, ErrorState, Input, PageHeader, Select, Textarea } from "@/design/components";

const INDUSTRY_PRESETS = [
  { value: "ecommerce", label: "E-commerce (General)" },
  { value: "sporting-goods", label: "Sporting Goods" },
  { value: "health-wellness", label: "Health & Wellness" },
  { value: "fashion-apparel", label: "Fashion & Apparel" },
  { value: "beauty-cosmetics", label: "Beauty & Cosmetics" },
  { value: "home-lifestyle", label: "Home & Lifestyle" },
  { value: "artisan-food", label: "Artisan Food" },
  { value: "jewelry-watches", label: "Jewelry & Watches" },
  { value: "outdoor-adventure", label: "Outdoor & Adventure" },
  { value: "pet-products", label: "Pet Products" },
  { value: "sports-fitness", label: "Sports & Fitness" },
  { value: "saas", label: "SaaS" },
  { value: "professional-services", label: "Professional Services" },
  { value: "real-estate", label: "Real Estate" },
  { value: "restaurants-cafes", label: "Restaurants & Cafes" },
  { value: "hotels-hospitality", label: "Hotels & Hospitality" },
  { value: "education", label: "Education" },
  { value: "medical-dental", label: "Medical & Dental" },
  { value: "creative-studios", label: "Creative Studios" },
  { value: "construction-trades", label: "Construction & Trades" },
  { value: "nonprofits-social", label: "Nonprofits & Social" },
  { value: "events-venues", label: "Events & Venues" },
];

const FEATURES = [
  { id: "ecommerce", label: "E-commerce / Shop" },
  { id: "blog", label: "Blog" },
  { id: "contact-form", label: "Contact Form" },
  { id: "auth", label: "Authentication / Login" },
  { id: "admin-panel", label: "Admin Panel" },
  { id: "product-catalog", label: "Product Catalog" },
];

interface FormData {
  target_url: string;
  api_key: string;
  admin_login: string;
  industry_preset: string;
  design_references: string;
  required_features: string[];
  nice_to_have: string;
  client_name: string;
  client_email: string;
}

export function IntakeForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormData>({
    target_url: "",
    api_key: "",
    admin_login: "",
    industry_preset: "ecommerce",
    design_references: "",
    required_features: [],
    nice_to_have: "",
    client_name: "",
    client_email: "",
  });

  const update = (field: keyof FormData, value: string | string[]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleFeature = (featureId: string) => {
    setForm((prev) => ({
      ...prev,
      required_features: prev.required_features.includes(featureId)
        ? prev.required_features.filter((f) => f !== featureId)
        : [...prev.required_features, featureId],
    }));
  };

  const isComplete = form.target_url && form.client_name && form.client_email;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      // Parse design references from newline/comma-separated text
      const designRefs = form.design_references
        .split(/[,\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const res = await fetch("/api/aurelix/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          design_references: designRefs,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Submission failed");
      }

      const data = await res.json();
      router.push(`/aurelix/status?id=${data.brief_id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <Container size="text" className="pb-24">
      <PageHeader title="Aurelix web builder">
        Give the pipeline an existing site and it builds a new one from it. You get a page to
        check on it, and a preview link if the build works out.
      </PageHeader>

      <form onSubmit={handleSubmit} className="grid gap-12">
        <fieldset className="grid gap-5">
          <legend className="mb-5 text-title">You</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Name" autoComplete="name" required value={form.client_name} onChange={(e) => update("client_name", e.target.value)} />
            <Input label="Email" type="email" autoComplete="email" required value={form.client_email} onChange={(e) => update("client_email", e.target.value)} />
          </div>
        </fieldset>

        <fieldset className="grid gap-5">
          <legend className="mb-5 text-title">The site to start from</legend>
          <Input
            label="Address"
            type="url"
            required
            value={form.target_url}
            onChange={(e) => update("target_url", e.target.value)}
            placeholder="https://your-store.myshopify.com"
            hint="A Shopify store or any other website."
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="API key" type="password" autoComplete="off" optional value={form.api_key} onChange={(e) => update("api_key", e.target.value)} />
            <Input label="Admin login URL" type="url" optional value={form.admin_login} onChange={(e) => update("admin_login", e.target.value)} placeholder="https://store.myshopify.com/admin" />
          </div>
          <Select label="Industry" options={INDUSTRY_PRESETS} value={form.industry_preset} onChange={(e) => update("industry_preset", e.target.value)} />
        </fieldset>

        <fieldset>
          <legend className="mb-5 text-title">What it needs</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <Checkbox key={f.id} label={f.label} checked={form.required_features.includes(f.id)} onChange={() => toggleFeature(f.id)} />
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-5">
          <legend className="mb-5 text-title">Anything else</legend>
          <Textarea
            label="Sites you like the look of"
            optional
            rows={3}
            value={form.design_references}
            onChange={(e) => update("design_references", e.target.value)}
            hint="One address per line."
          />
          <Textarea label="Nice to have" optional rows={3} value={form.nice_to_have} onChange={(e) => update("nice_to_have", e.target.value)} />
        </fieldset>

        {error && <ErrorState title="The request was not sent">{error}</ErrorState>}
        <Button type="submit" size="lg" loading={submitting} disabled={!isComplete} className="justify-self-start">
          {submitting ? "Sending" : "Send build request"}
        </Button>
      </form>
    </Container>
  );
}
