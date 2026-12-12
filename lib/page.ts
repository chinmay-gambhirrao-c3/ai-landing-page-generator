import { z } from "zod";

// What a marketer types in. Validated on the server: it comes from the browser.
export const BriefSchema = z.object({
  campaign: z.string().trim().min(3, "Campaign name: at least 3 characters.").max(120, "Campaign name: at most 120 characters."),
  offering: z.string().trim().min(10, "What are we promoting: describe it in at least 10 characters.").max(1500, "What are we promoting: at most 1500 characters."),
  audience: z.string().trim().min(3, "Who is it for: at least 3 characters.").max(300, "Who is it for: at most 300 characters."),
  keyMessage: z.string().trim().min(3, "Key message: at least 3 characters.").max(500, "Key message: at most 500 characters."),
  proof: z.string().trim().max(1500, "Proof points: at most 1500 characters."),
  ctaLabel: z.string().trim().min(2, "Button text: at least 2 characters.").max(40, "Button text: at most 40 characters."),
  ctaUrl: z.url({ protocol: /^https?$/, error: "Button link must be a full web address starting with https://" }), // blocks javascript: links in the rendered CTA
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
