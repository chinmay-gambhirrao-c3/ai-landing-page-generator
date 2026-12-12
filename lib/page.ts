import { z } from "zod";

// What a marketer types in. Validated on the server: it comes from the browser.
export const BriefSchema = z.object({
  campaign: z.string().trim().min(3).max(120),
  offering: z.string().trim().min(10).max(1500),
  audience: z.string().trim().min(3).max(300),
  keyMessage: z.string().trim().min(3).max(500),
  proof: z.string().trim().max(1500),
  ctaLabel: z.string().trim().min(2).max(40),
  ctaUrl: z.url({ protocol: /^https?$/ }), // blocks javascript: links in the rendered CTA
});
export type Brief = z.infer<typeof BriefSchema>;

const item = z.object({ title: z.string(), text: z.string() });

// What Claude returns. The CTA label and link come from the brief, never from the model.
export const PageSchema = z.object({
  seoTitle: z.string(),
  seoDescription: z.string(),
  hero: z.object({ eyebrow: z.string(), headline: z.string(), subheadline: z.string() }),
  benefits: z.object({ heading: z.string(), items: z.array(item) }),
  process: z.object({ heading: z.string(), steps: z.array(item) }),
  proofPoints: z.array(z.object({ value: z.string(), label: z.string() })),
  faq: z.array(z.object({ question: z.string(), answer: z.string() })),
  finalCta: z.object({ heading: z.string(), text: z.string() }),
});
export type PageContent = z.infer<typeof PageSchema>;

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
