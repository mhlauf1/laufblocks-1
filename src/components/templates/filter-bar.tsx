"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { motion } from "framer-motion";

type FilterBarProps = {
  industries: Array<{ _id: string; name: string; slug: string; icon: string | null }>;
  activeType: string | null;
  activeIndustry: string | null;
};

const typeFilters = [
  { label: "All", value: null },
  { label: "Components", value: "component" },
  { label: "Sections", value: "section" },
  { label: "Pages", value: "page" },
  { label: "Full-Stack", value: "full-stack" },
] as const;

export function FilterBar({ industries, activeType, activeIndustry }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/templates?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-1.5">
        {typeFilters.map((filter) => {
          const isActive = activeType === filter.value;
          return (
            <button
              key={filter.label}
              onClick={() => updateFilter("type", filter.value)}
              className="relative rounded-[var(--radius-md)] px-3.5 py-2 font-sans text-sm font-medium transition-colors"
            >
              {isActive && (
                <motion.span
                  layoutId="activeTypeFilter"
                  className="absolute inset-0 rounded-[var(--radius-md)] bg-accent"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                />
              )}
              <span
                className={`relative z-10 ${
                  isActive ? "text-accent-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {filter.label}
              </span>
            </button>
          );
        })}
      </div>
      {industries.length > 0 && (
        <select
          value={activeIndustry || ""}
          onChange={(e) => updateFilter("industry", e.target.value || null)}
          className="rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2 font-sans text-sm text-foreground outline-none transition-colors focus:border-accent"
        >
          <option value="">All Industries</option>
          {industries.map((industry) => (
            <option key={industry._id} value={industry.slug}>
              {industry.icon ? `${industry.icon} ` : ""}{industry.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
