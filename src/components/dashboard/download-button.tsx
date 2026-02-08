"use client";

import { useState, useTransition } from "react";
import { initiateDownload } from "@/actions/download";

type DownloadButtonProps = {
  slug: string;
  isFree: boolean;
};

export function DownloadButton({ slug, isFree }: DownloadButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDownload() {
    setError(null);
    startTransition(async () => {
      const result = await initiateDownload(slug, undefined, isFree);
      if (result.error) {
        setError(result.error);
      } else if (result.url) {
        window.open(result.url, "_blank");
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span className="text-xs text-destructive">{error}</span>
      )}
      <button
        onClick={handleDownload}
        disabled={isPending}
        className="inline-flex h-9 items-center rounded-[var(--radius-md)] bg-accent px-4 font-sans text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90 disabled:opacity-50"
      >
        {isPending ? "Downloading..." : "Download"}
      </button>
    </div>
  );
}
