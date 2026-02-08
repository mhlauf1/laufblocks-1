import type { Metadata } from "next";
import { Suspense } from "react";
import { client } from "@/sanity/lib/client";
import {
  TEMPLATES_QUERY,
  TEMPLATES_BY_TYPE_QUERY,
  TEMPLATES_BY_INDUSTRY_QUERY,
  TEMPLATES_COUNT_QUERY,
  INDUSTRIES_QUERY,
} from "@/sanity/lib/queries";
import { FilterBar } from "@/components/templates/filter-bar";
import { TemplateGrid } from "@/components/templates/template-grid";

export const metadata: Metadata = {
  title: "Templates",
  description:
    "Browse our collection of premium web templates with AI customization prompts.",
};

async function getTemplates(type: string | null, industrySlug: string | null) {
  if (type) {
    return client.fetch(TEMPLATES_BY_TYPE_QUERY, { type });
  }

  if (industrySlug) {
    const industries = await client.fetch(INDUSTRIES_QUERY);
    const industry = industries.find(
      (i: { slug: string }) => i.slug === industrySlug
    );
    if (industry) {
      return client.fetch(TEMPLATES_BY_INDUSTRY_QUERY, {
        industryId: industry._id,
      });
    }
  }

  return client.fetch(TEMPLATES_QUERY);
}

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; industry?: string }>;
}) {
  const { type, industry } = await searchParams;
  const activeType = type || null;
  const activeIndustry = industry || null;

  const [templates, totalCount, industries] = await Promise.all([
    getTemplates(activeType, activeIndustry),
    client.fetch(TEMPLATES_COUNT_QUERY),
    client.fetch(INDUSTRIES_QUERY),
  ]);

  return (
    <div className="mx-auto max-w-[var(--content-max-width)] px-[var(--page-padding)] py-[var(--section-gap)]">
      <div className="flex flex-col gap-1">
        <h1
          className="font-heading font-bold tracking-tight"
          style={{
            fontSize: "var(--text-heading)",
            lineHeight: "var(--leading-heading)",
          }}
        >
          Templates
        </h1>
        <p className="text-muted" style={{ fontSize: "var(--text-subheading)" }}>
          {totalCount} premium templates with AI customization prompts.
        </p>
      </div>

      <div className="mt-8">
        <Suspense>
          <FilterBar
            industries={industries}
            activeType={activeType}
            activeIndustry={activeIndustry}
          />
        </Suspense>
      </div>

      <div className="mt-8">
        <TemplateGrid templates={templates} />
      </div>
    </div>
  );
}
