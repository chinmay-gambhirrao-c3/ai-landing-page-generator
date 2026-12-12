import { defineField, defineType } from "sanity";

const text = (name: string, title = name) => defineField({ name, title, type: "text", rows: 2 });
const str = (name: string, title = name) => defineField({ name, title, type: "string" });
const items = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    of: [{ type: "object", fields: [str("title", "Title"), text("text", "Text")] }],
  });

// Mirrors PageSchema in lib/page.ts so marketers can edit every generated field before publishing.
export const landingPage = defineType({
  name: "landingPage",
  title: "Landing page",
  type: "document",
  fields: [
    str("title", "Campaign"),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({
      name: "cta",
      title: "Call to action",
      type: "object",
      fields: [str("label", "Label"), defineField({ name: "url", title: "Link", type: "url" })],
    }),
    defineField({
      name: "content",
      title: "Page content",
      type: "object",
      fields: [
        str("seoTitle", "SEO title"),
        text("seoDescription", "SEO description"),
        defineField({
          name: "hero",
          type: "object",
          fields: [str("eyebrow", "Eyebrow"), str("headline", "Headline"), text("subheadline", "Subheadline")],
        }),
        defineField({
          name: "benefits",
          type: "object",
          fields: [str("heading", "Heading"), items("items", "Benefits")],
        }),
        defineField({
          name: "process",
          type: "object",
          fields: [str("heading", "Heading"), items("steps", "Steps")],
        }),
        defineField({
          name: "proofPoints",
          title: "Proof points",
          type: "array",
          of: [{ type: "object", fields: [str("value", "Value"), str("label", "Label")] }],
        }),
        defineField({
          name: "faq",
          title: "FAQ",
          type: "array",
          of: [{ type: "object", fields: [str("question", "Question"), text("answer", "Answer")] }],
        }),
        defineField({ name: "finalCta", title: "Closing section", type: "object", fields: [str("heading", "Heading"), text("text", "Text")] }),
      ],
    }),
    defineField({ name: "brief", title: "Original brief", type: "text", readOnly: true }),
    defineField({
      name: "study",
      title: "Study timing",
      type: "object",
      readOnly: true,
      fields: [
        str("participantCode", "Participant code"),
        defineField({ name: "secondsToGenerate", type: "number" }),
        defineField({ name: "secondsToSave", type: "number" }),
      ],
    }),
  ],
});
