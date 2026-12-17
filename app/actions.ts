"use server";

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { BriefSchema, PageSchema, slugify, type Brief, type PageContent } from "@/lib/page";
import { writeClient } from "@/lib/sanity";

const SYSTEM = `You write B2B landing page copy for c3digitus, a digital marketing partner for industrial and manufacturing companies.
Voice: confident, specific, plain American English, no hype words. Short headlines (under 12 words).
Rules:
- Use only facts given in the brief. Never invent statistics, client names, testimonials, awards or guarantees.
- proofPoints: only figures that appear in the brief's proof section; return an empty list if there are none.
- benefits: exactly 3 items. process: 3 steps. faq: 3 to 5 questions a buyer in this audience would ask.
- seoTitle under 60 characters, seoDescription under 155 characters.`;

// Control condition for the evaluation: same model and output structure, no voice or no-invention rules.
const BASELINE = "You are a marketing copywriter. Write landing page content for this brief.";

// Sanity Studio needs a unique _key on every array item to edit it.
function withKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((v) => ({ _key: crypto.randomUUID().slice(0, 12), ...(withKeys(v) as object) }));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withKeys(v)]));
  return value;
}

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

// Server Functions are reachable by direct POST, so every call checks the passcode.
function checkPasscode(passcode: string) {
  const expected = process.env.APP_PASSCODE;
  return Boolean(expected) && passcode === expected;
}

export async function generatePage(input: Brief, passcode: string, mode: "guarded" | "baseline" = "guarded"): Promise<Result<PageContent>> {
  if (!checkPasscode(passcode)) return { ok: false, error: "Wrong passcode." };
  const brief = BriefSchema.safeParse(input);
  if (!brief.success) return { ok: false, error: brief.error.issues[0].message };

  const b = brief.data;
  try {
    const response = await new Anthropic().beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "medium", format: betaZodOutputFormat(PageSchema) },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: mode === "baseline" ? BASELINE : SYSTEM,
      messages: [
        {
          role: "user",
          content: `Campaign: ${b.campaign}\nOffering: ${b.offering}\nAudience: ${b.audience}\nKey message: ${b.keyMessage}\nProof (facts we may use): ${b.proof || "none"}\nCall to action: ${b.ctaLabel}`,
        },
      ],
    });
    if (response.stop_reason === "refusal") return { ok: false, error: "The AI declined this brief. Please rephrase it." };
    if (response.stop_reason === "max_tokens" || !response.parsed_output) return { ok: false, error: "The AI response was incomplete. Please try again." };
    return { ok: true, data: response.parsed_output };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) return { ok: false, error: "The AI API key is missing or invalid." };
    if (error instanceof Anthropic.RateLimitError) return { ok: false, error: "Too many requests. Wait a minute and try again." };
    if (error instanceof Anthropic.APIError) return { ok: false, error: `AI service error (${error.status}). Please try again.` };
    throw error;
  }
}

export async function saveDraft(
  input: Brief,
  content: PageContent,
  study: { participantCode: string; secondsToGenerate: number; secondsToSave: number },
  passcode: string,
): Promise<Result<{ slug: string }>> {
  if (!checkPasscode(passcode)) return { ok: false, error: "Wrong passcode." };
  const brief = BriefSchema.safeParse(input);
  const page = PageSchema.safeParse(content);
  if (!brief.success || !page.success) return { ok: false, error: "The page data is invalid. Generate it again." };

  const slug = `${slugify(brief.data.campaign)}-${crypto.randomUUID().slice(0, 6)}`;
  try {
    // "drafts." prefix: the page stays unpublished until someone reviews and publishes it in the Studio.
    await writeClient().create({
      _id: `drafts.${slug}`,
      _type: "landingPage",
      title: brief.data.campaign,
      slug: { _type: "slug", current: slug },
      cta: { label: brief.data.ctaLabel, url: brief.data.ctaUrl },
      content: withKeys(page.data),
      brief: JSON.stringify(brief.data, null, 2),
      study: {
        participantCode: study.participantCode.slice(0, 40),
        secondsToGenerate: Math.max(0, Math.round(study.secondsToGenerate)),
        secondsToSave: Math.max(0, Math.round(study.secondsToSave)),
      },
    });
    return { ok: true, data: { slug } };
  } catch (error) {
    console.error("Sanity save failed", error);
    return { ok: false, error: "Could not save to Sanity. Check the write token and CORS settings." };
  }
}
