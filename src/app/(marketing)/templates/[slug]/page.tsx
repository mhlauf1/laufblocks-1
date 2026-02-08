import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import {
  TEMPLATE_BY_SLUG_QUERY,
  TEMPLATE_SLUGS_QUERY,
} from "@/sanity/lib/queries";
import { PromptList } from "@/components/templates/prompt-list";
import { TemplateCta } from "@/components/templates/template-cta";

export async function generateStaticParams() {
  const slugs = await client
    .withConfig({ useCdn: false })
    .fetch(TEMPLATE_SLUGS_QUERY);
  return slugs.map((s: { slug: string }) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = await client.fetch(TEMPLATE_BY_SLUG_QUERY, { slug });
  if (!template) return { title: "Template Not Found" };
  return {
    title: template.title,
    description: template.shortDescription || undefined,
  };
}

const typeLabels: Record<string, string> = {
  component: "Component",
  section: "Section",
  page: "Page",
  "full-stack": "Full-Stack",
};

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = await client.fetch(TEMPLATE_BY_SLUG_QUERY, { slug });
  if (!template) notFound();

  const isFree = template.status === "free";

  return (
    <div className="mx-auto max-w-[var(--content-max-width)] px-[var(--page-padding)] py-[var(--section-gap)]">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted">
        <Link href="/templates" className="transition-colors hover:text-foreground">
          Templates
        </Link>
        <span>/</span>
        <span className="text-foreground">{template.title}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
        {/* Main content */}
        <div>
          {/* Hero image */}
          {(template.heroImage?.asset || template.thumbnail?.asset) && (
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border">
              <Image
                src={urlFor(template.heroImage?.asset ? template.heroImage : template.thumbnail)
                  .width(960)
                  .height(540)
                  .url()}
                alt={
                  (template.heroImage?.alt || template.thumbnail?.alt || template.title) as string
                }
                width={960}
                height={540}
                className="h-auto w-full object-cover"
                priority
                placeholder={
                  (template.heroImage?.asset?.metadata?.lqip ||
                    template.thumbnail?.asset?.metadata?.lqip)
                    ? "blur"
                    : "empty"
                }
                blurDataURL={
                  template.heroImage?.asset?.metadata?.lqip ||
                  template.thumbnail?.asset?.metadata?.lqip
                }
              />
            </div>
          )}

          {/* Title + meta for mobile */}
          <div className="mt-8 lg:hidden">
            <TemplateHeader template={template} isFree={isFree} />
          </div>

          {/* Description */}
          {template.shortDescription && (
            <div className="mt-8">
              <h2 className="font-heading text-xl font-semibold">About</h2>
              <p className="mt-3 leading-relaxed text-muted">
                {template.shortDescription}
              </p>
            </div>
          )}

          {/* Features */}
          {template.features && template.features.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-xl font-semibold">Features</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {template.features.map((feature: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted">
                    <span className="mt-0.5 text-accent">&#10003;</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* What's Included */}
          {template.includes && template.includes.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-xl font-semibold">
                What&apos;s Included
              </h2>
              <ul className="mt-4 space-y-2">
                {template.includes.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted">
                    <span className="mt-0.5 text-accent">&#9632;</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Screenshots */}
          {template.screenshots && template.screenshots.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-xl font-semibold">Screenshots</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {template.screenshots.map(
                  (
                    screenshot: {
                      _key?: string;
                      asset: { _id: string; url: string; metadata: { lqip: string; dimensions: { width: number; height: number } } } | null;
                      alt: string | null;
                      caption: string | null;
                    },
                    i: number
                  ) => (
                    <div key={screenshot._key || i} className="overflow-hidden rounded-[var(--radius-md)] border border-border">
                      {screenshot.asset && (
                        <Image
                          src={urlFor(screenshot).width(480).height(300).url()}
                          alt={screenshot.alt || `Screenshot ${i + 1}`}
                          width={480}
                          height={300}
                          className="h-auto w-full object-cover"
                        />
                      )}
                      {screenshot.caption && (
                        <p className="px-3 py-2 text-xs text-muted">
                          {screenshot.caption}
                        </p>
                      )}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* AI Prompts */}
          {template.prompts && template.prompts.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-xl font-semibold">
                AI Customization Prompts
              </h2>
              <p className="mt-2 text-sm text-muted">
                {isFree
                  ? "These prompts help you customize this template with AI tools."
                  : "Purchase this template to unlock the full prompt text for AI customization."}
              </p>
              <div className="mt-4">
                <PromptList prompts={template.prompts} isUnlocked={isFree} />
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <TemplateHeader template={template} isFree={isFree} />
            <TemplateCta template={template} />
            <TemplateMeta template={template} />
          </div>
        </div>
      </div>

      {/* Mobile CTA */}
      <div className="mt-10 lg:hidden">
        <TemplateCta template={template} />
      </div>
    </div>
  );
}

function TemplateHeader({
  template,
  isFree,
}: {
  template: {
    title: string;
    templateType: string | null;
    price: number | null;
    industries: Array<{ _id: string; name: string; slug: string; icon: string | null }> | null;
  };
  isFree: boolean;
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <h1 className="font-heading text-2xl font-bold leading-tight">
          {template.title}
        </h1>
        <span
          className={`shrink-0 rounded-[var(--radius-sm)] px-3 py-1.5 font-sans text-sm font-bold ${
            isFree
              ? "bg-emerald-50 text-emerald-700"
              : "bg-accent/10 text-accent"
          }`}
        >
          {isFree ? "Free" : `$${template.price}`}
        </span>
      </div>
      {template.templateType && (
        <span className="mt-3 inline-block rounded-[var(--radius-sm)] bg-surface-raised px-2.5 py-1 text-xs font-medium text-muted">
          {typeLabels[template.templateType] || template.templateType}
        </span>
      )}
      {template.industries && template.industries.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {template.industries.map((industry) => (
            <span
              key={industry._id}
              className="rounded-[var(--radius-sm)] bg-surface-raised px-2 py-0.5 text-xs text-muted"
            >
              {industry.icon && `${industry.icon} `}{industry.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function TemplateMeta({
  template,
}: {
  template: {
    version: string | null;
    fileSize: string | null;
    setupTime: string | null;
    techStack: string[] | null;
  };
}) {
  const items = [
    { label: "Version", value: template.version },
    { label: "File Size", value: template.fileSize },
    { label: "Setup Time", value: template.setupTime },
  ].filter((item) => item.value);

  if (items.length === 0 && (!template.techStack || template.techStack.length === 0)) {
    return null;
  }

  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
      <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted">
        Details
      </h3>
      {items.length > 0 && (
        <dl className="mt-3 space-y-2.5">
          {items.map((item) => (
            <div key={item.label} className="flex justify-between text-sm">
              <dt className="text-muted">{item.label}</dt>
              <dd className="font-medium text-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {template.techStack && template.techStack.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          <dt className="text-sm text-muted">Tech Stack</dt>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {template.techStack.map((tech: string) => (
              <span
                key={tech}
                className="rounded-[var(--radius-sm)] bg-surface-raised px-2 py-0.5 font-mono text-xs text-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
