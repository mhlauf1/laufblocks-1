import { defineType, defineField, defineArrayMember } from "sanity";
import { ComponentIcon } from "@sanity/icons";

export const template = defineType({
  name: "template",
  title: "Template",
  type: "document",
  icon: ComponentIcon,
  groups: [
    { name: "identity", title: "Identity", default: true },
    { name: "pricing", title: "Pricing" },
    { name: "categorization", title: "Categorization" },
    { name: "visuals", title: "Visual Assets" },
    { name: "prompts", title: "AI Prompts" },
    { name: "metadata", title: "Metadata" },
  ],
  fields: [
    // ── Identity ──────────────────────────────────────────────
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "identity",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "identity",
      options: { source: "title", maxLength: 96 },
      description: "Bridge key between Sanity and Postgres",
      validation: (rule) =>
        rule.required().custom((slug) => {
          if (!slug?.current) return "Required";
          if (!/^[a-z0-9-]+$/.test(slug.current)) {
            return "Slug must be lowercase with hyphens only";
          }
          return true;
        }),
    }),
    defineField({
      name: "shortDescription",
      title: "Short Description",
      type: "text",
      group: "identity",
      rows: 2,
      validation: (rule) =>
        rule.max(160).warning("Keep under 160 characters for best SEO"),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "blockContent",
      group: "identity",
    }),

    // ── Pricing ───────────────────────────────────────────────
    defineField({
      name: "price",
      title: "Price (USD)",
      type: "number",
      group: "pricing",
      description: "Price in dollars (e.g. 49). Leave empty for free templates.",
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: "stripePriceId",
      title: "Stripe Price ID",
      type: "string",
      group: "pricing",
      description: "Stripe price_xxx ID for this template",
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      group: "pricing",
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
          { title: "Free", value: "free" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
    }),

    // ── Categorization ────────────────────────────────────────
    defineField({
      name: "templateType",
      title: "Template Type",
      type: "string",
      group: "categorization",
      options: {
        list: [
          { title: "Component", value: "component" },
          { title: "Section", value: "section" },
          { title: "Page", value: "page" },
          { title: "Full-Stack", value: "full-stack" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "industries",
      title: "Industries",
      type: "array",
      group: "categorization",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "industry" }],
        }),
      ],
    }),
    defineField({
      name: "techStack",
      title: "Tech Stack",
      type: "array",
      group: "categorization",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),

    // ── Visual Assets ─────────────────────────────────────────
    defineField({
      name: "thumbnail",
      title: "Thumbnail",
      type: "image",
      group: "visuals",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alternative Text",
          validation: (rule) =>
            rule.required().warning("Alt text is important for accessibility"),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroImage",
      title: "Hero Image",
      type: "image",
      group: "visuals",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alternative Text",
        }),
      ],
    }),
    defineField({
      name: "screenshots",
      title: "Screenshots",
      type: "array",
      group: "visuals",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              type: "string",
              title: "Alternative Text",
            }),
            defineField({
              name: "caption",
              type: "string",
              title: "Caption",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "previewUrl",
      title: "Preview URL",
      type: "url",
      group: "visuals",
      description: "Live preview URL for this template",
    }),

    // ── AI Prompts ────────────────────────────────────────────
    defineField({
      name: "prompts",
      title: "AI Prompts",
      type: "array",
      group: "prompts",
      of: [defineArrayMember({ type: "aiPrompt" })],
    }),

    // ── Metadata ──────────────────────────────────────────────
    defineField({
      name: "version",
      title: "Version",
      type: "string",
      group: "metadata",
      initialValue: "1.0.0",
    }),
    defineField({
      name: "fileSize",
      title: "File Size",
      type: "string",
      group: "metadata",
      description: "e.g. 2.4 MB",
    }),
    defineField({
      name: "setupTime",
      title: "Setup Time",
      type: "string",
      group: "metadata",
      description: "e.g. 5 minutes",
    }),
    defineField({
      name: "features",
      title: "Features",
      type: "array",
      group: "metadata",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "includes",
      title: "Includes",
      type: "array",
      group: "metadata",
      of: [defineArrayMember({ type: "string" })],
    }),
  ],
  preview: {
    select: {
      title: "title",
      status: "status",
      templateType: "templateType",
      media: "thumbnail",
    },
    prepare({ title, status, templateType, media }) {
      return {
        title: title || "Untitled Template",
        subtitle: [templateType, status].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
