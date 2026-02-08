"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { urlFor } from "@/sanity/lib/image";

type TemplateCardProps = {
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
  index?: number;
};

const typeLabels: Record<string, string> = {
  component: "Component",
  section: "Section",
  page: "Page",
  "full-stack": "Full-Stack",
};

export function TemplateCard({
  title,
  slug,
  shortDescription,
  price,
  status,
  templateType,
  thumbnail,
  industries,
  index = 0,
}: TemplateCardProps) {
  const isFree = status === "free";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
    >
      <Link
        href={`/templates/${slug}`}
        className="group block overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-raised">
          {thumbnail?.asset ? (
            <Image
              src={urlFor(thumbnail).width(640).height(400).url()}
              alt={thumbnail.alt || title}
              width={640}
              height={400}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              placeholder={thumbnail.asset.metadata?.lqip ? "blur" : "empty"}
              blurDataURL={thumbnail.asset.metadata?.lqip}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <span className="font-mono text-sm">No preview</span>
            </div>
          )}
          {templateType && (
            <span className="absolute left-3 top-3 rounded-[var(--radius-sm)] bg-surface/90 px-2 py-1 font-sans text-xs font-medium text-foreground backdrop-blur-sm">
              {typeLabels[templateType] || templateType}
            </span>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-heading text-lg font-semibold leading-snug text-foreground">
              {title}
            </h3>
            <span
              className={`shrink-0 rounded-[var(--radius-sm)] px-2.5 py-1 font-sans text-xs font-semibold ${
                isFree
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-accent/10 text-accent"
              }`}
            >
              {isFree ? "Free" : `$${price}`}
            </span>
          </div>
          {shortDescription && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
              {shortDescription}
            </p>
          )}
          {industries && industries.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {industries.map((industry) => (
                <span
                  key={industry._id}
                  className="rounded-[var(--radius-sm)] bg-surface-raised px-2 py-0.5 text-xs text-muted"
                >
                  {industry.icon && `${industry.icon} `}
                  {industry.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
