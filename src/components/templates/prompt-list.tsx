"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Prompt = {
  _key: string;
  title: string;
  description: string | null;
  promptText: string;
  targetFile: string | null;
  difficulty: string | null;
  tool: string | null;
};

type PromptListProps = {
  prompts: Prompt[];
  isUnlocked: boolean;
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-emerald-50 text-emerald-700",
  intermediate: "bg-amber-50 text-amber-700",
  advanced: "bg-rose-50 text-rose-700",
};

const toolLabels: Record<string, string> = {
  "claude-code": "Claude Code",
  cursor: "Cursor",
  any: "Any AI Tool",
};

export function PromptList({ prompts, isUnlocked }: PromptListProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {prompts.map((prompt) => {
        const isExpanded = expandedKey === prompt._key;
        return (
          <div
            key={prompt._key}
            className="overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface"
          >
            <button
              onClick={() =>
                setExpandedKey(isExpanded ? null : prompt._key)
              }
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-raised"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-sans text-sm font-semibold text-foreground">
                    {prompt.title}
                  </span>
                  {prompt.difficulty && (
                    <span
                      className={`rounded-[var(--radius-sm)] px-1.5 py-0.5 text-[10px] font-medium ${
                        difficultyColors[prompt.difficulty] || "bg-surface-raised text-muted"
                      }`}
                    >
                      {prompt.difficulty}
                    </span>
                  )}
                  {prompt.tool && (
                    <span className="rounded-[var(--radius-sm)] bg-surface-raised px-1.5 py-0.5 text-[10px] font-medium text-muted">
                      {toolLabels[prompt.tool] || prompt.tool}
                    </span>
                  )}
                </div>
                {prompt.description && (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {prompt.description}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-muted transition-transform duration-200"
                style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}
              >
                &#9662;
              </span>
            </button>
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border px-5 py-4">
                    {isUnlocked ? (
                      <>
                        {prompt.targetFile && (
                          <p className="mb-2 text-xs text-muted">
                            Target: <code className="font-mono text-foreground">{prompt.targetFile}</code>
                          </p>
                        )}
                        <pre className="overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-md)] bg-[#1c1917] p-4 font-mono text-xs leading-relaxed text-[#e7e5e4]">
                          {prompt.promptText}
                        </pre>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-4 text-center">
                        <span className="text-2xl">&#128274;</span>
                        <p className="text-sm font-medium text-foreground">
                          Purchase to unlock
                        </p>
                        <p className="max-w-xs text-xs text-muted">
                          The full prompt text is available after purchasing this template.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
