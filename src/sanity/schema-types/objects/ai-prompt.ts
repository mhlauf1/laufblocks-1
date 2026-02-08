import { defineType, defineField } from "sanity";
import { RobotIcon } from "@sanity/icons";

export const aiPrompt = defineType({
  name: "aiPrompt",
  title: "AI Prompt",
  type: "object",
  icon: RobotIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
      description: "Public description shown before purchase",
    }),
    defineField({
      name: "promptText",
      title: "Prompt Text",
      type: "text",
      rows: 8,
      description: "Full prompt text — gated behind purchase",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "targetFile",
      title: "Target File",
      type: "string",
      description: "Which file this prompt modifies (e.g. src/app/page.tsx)",
    }),
    defineField({
      name: "difficulty",
      title: "Difficulty",
      type: "string",
      options: {
        list: [
          { title: "Beginner", value: "beginner" },
          { title: "Intermediate", value: "intermediate" },
          { title: "Advanced", value: "advanced" },
        ],
        layout: "radio",
      },
      initialValue: "beginner",
    }),
    defineField({
      name: "tool",
      title: "Tool",
      type: "string",
      options: {
        list: [
          { title: "Claude Code", value: "claude-code" },
          { title: "Cursor", value: "cursor" },
          { title: "Any", value: "any" },
        ],
        layout: "radio",
      },
      initialValue: "any",
    }),
  ],
  preview: {
    select: {
      title: "title",
      difficulty: "difficulty",
      tool: "tool",
    },
    prepare({ title, difficulty, tool }) {
      return {
        title: title || "Untitled Prompt",
        subtitle: [difficulty, tool].filter(Boolean).join(" · "),
      };
    },
  },
});
