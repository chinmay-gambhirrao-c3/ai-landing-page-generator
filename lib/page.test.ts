import { test } from "node:test";
import assert from "node:assert/strict";
import { BriefSchema, slugify } from "./page.ts";

const brief = {
  campaign: "Spring CNC Launch",
  offering: "Five-axis CNC machining for aerospace parts",
  audience: "Procurement heads at aerospace suppliers",
  keyMessage: "Tighter tolerances, shorter lead times",
  proof: "",
  ctaLabel: "Book an Intro Call",
  ctaUrl: "https://example.com/contact",
};

test("accepts a complete brief", () => {
  assert.equal(BriefSchema.safeParse(brief).success, true);
});

test("rejects non-http CTA links", () => {
  assert.equal(BriefSchema.safeParse({ ...brief, ctaUrl: "javascript:alert(1)" }).success, false);
});

test("rejects a missing required field", () => {
  assert.equal(BriefSchema.safeParse({ ...brief, offering: " " }).success, false);
});

test("slugify makes URL-safe slugs", () => {
  assert.equal(slugify("  Spring CNC Launch — 2027!  "), "spring-cnc-launch-2027");
});

test("names the field that failed", () => {
  const r = BriefSchema.safeParse({ ...brief, offering: "shoes", ctaUrl: "https://c3digitus.com" });
  assert.match(r.error!.issues[0].message, /What are we promoting/);
  assert.equal(r.error!.issues.length, 1); // the link itself is valid
});
