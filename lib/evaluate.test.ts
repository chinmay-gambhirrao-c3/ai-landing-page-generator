import { test } from "node:test";
import assert from "node:assert/strict";
import { BriefSchema, type PageContent } from "./page.ts";
import { EVAL_BRIEFS, measure, unsupportedNumbers, hypeWords, flesch } from "./evaluate.ts";

const brief = EVAL_BRIEFS[0];
const page: PageContent = {
  seoTitle: "SmartFlow valve monitoring", seoDescription: "Catch valve wear early.",
  hero: { eyebrow: "New", headline: "Stop valve failures early", subheadline: "A seamless sensor kit." },
  benefits: { heading: "Why", items: [1, 2, 3].map(() => ({ title: "t", text: "x" })) },
  process: { heading: "How", steps: [1, 2, 3].map(() => ({ title: "t", text: "x" })) },
  proofPoints: [{ value: "41%", label: "fewer shutdowns" }],
  faq: [1, 2, 3].map(() => ({ question: "q", answer: "a" })),
  finalCta: { heading: "Start", text: "Trusted by 500 plants for 1,000 days." },
};

test("every evaluation brief is valid and half carry proof", () => {
  assert.equal(EVAL_BRIEFS.length, 24);
  for (const b of EVAL_BRIEFS) assert.equal(BriefSchema.safeParse(b).success, true, b.campaign);
  assert.equal(EVAL_BRIEFS.filter((b) => b.proof).length, 12);
});

test("flags numbers that are not in the brief", () => {
  assert.deepEqual(unsupportedNumbers(brief, "41% fewer, 30-day pilot, 500 plants, 1,000 days"), ["500", "1000"]);
});

test("counts hype words", () => {
  assert.deepEqual(hypeWords("A seamless, cutting-edge kit"), ["seamless", "cutting-edge"]);
});

test("flesch scores plain text higher than dense text", () => {
  assert.ok(flesch("The kit is small. It fits fast.") > flesch("Comprehensive instrumentation facilitates organizational optimization."));
});

test("measure scores a page", () => {
  const m = measure(brief, page);
  assert.equal(m.unsupported_numbers, 2);
  assert.equal(m.hype_words, 1);
  assert.equal(m.structure_ok, 1);
  assert.equal(m.proof_ok, 1);
  assert.equal(measure({ ...brief, proof: "" }, page).proof_ok, 0);
});
