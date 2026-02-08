import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="mx-auto max-w-[var(--content-max-width)] px-[var(--page-padding)] py-[var(--section-gap)]">
      <h1
        className="font-heading font-bold tracking-tight"
        style={{ fontSize: "var(--text-heading)", lineHeight: "var(--leading-heading)" }}
      >
        {slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
      </h1>
      <div className="mt-8 rounded-[var(--radius-lg)] border border-border bg-surface p-12 text-center text-muted">
        Template detail page coming soon.
      </div>
    </div>
  );
}
