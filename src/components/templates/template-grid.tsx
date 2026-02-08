"use client";

import { TemplateCard } from "./template-card";

type Template = {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  price: number | null;
  status: string | null;
  templateType: string | null;
  thumbnail: {
    asset: { _id: string; url: string; metadata: { lqip: string; dimensions: { width: number; height: number } } } | null;
    alt: string | null;
  } | null;
  industries: Array<{ _id: string; name: string; slug: string; icon: string | null }> | null;
};

type TemplateGridProps = {
  templates: Template[];
};

export function TemplateGrid({ templates }: TemplateGridProps) {
  if (templates.length === 0) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center">
        <p className="font-heading text-lg font-medium text-foreground">
          No templates found
        </p>
        <p className="mt-2 text-sm text-muted">
          Try adjusting your filters to find what you&apos;re looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template, index) => (
        <TemplateCard
          key={template._id}
          title={template.title}
          slug={template.slug}
          shortDescription={template.shortDescription}
          price={template.price}
          status={template.status}
          templateType={template.templateType}
          thumbnail={template.thumbnail}
          industries={template.industries}
          index={index}
        />
      ))}
    </div>
  );
}
