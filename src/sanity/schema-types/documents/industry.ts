import { defineType, defineField } from "sanity";
import { TagIcon } from "@sanity/icons";

export const industry = defineType({
  name: "industry",
  title: "Industry",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "icon",
      title: "Icon",
      type: "string",
      description: "Emoji or icon identifier for this industry",
    }),
  ],
  preview: {
    select: {
      title: "name",
      icon: "icon",
    },
    prepare({ title, icon }) {
      return {
        title: icon ? `${icon} ${title}` : title,
      };
    },
  },
});
