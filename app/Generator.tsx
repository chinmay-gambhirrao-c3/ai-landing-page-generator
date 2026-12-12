"use client";

import { useRef, useState, useTransition } from "react";
import LandingPage from "@/components/LandingPage";
import type { Brief, PageContent } from "@/lib/page";
import { generatePage, saveDraft } from "./actions";

const FIELDS: { name: keyof Brief; label: string; hint?: string; long?: boolean; optional?: boolean }[] = [
  { name: "campaign", label: "Campaign name" },
  { name: "offering", label: "What are we promoting?", long: true },
  { name: "audience", label: "Who is it for?" },
  { name: "keyMessage", label: "Key message or offer" },
  { name: "proof", label: "Proof points", hint: "Real figures or facts only. The AI will not invent any.", long: true, optional: true },
  { name: "ctaLabel", label: "Button text", hint: "e.g. Book an Intro Call" },
  { name: "ctaUrl", label: "Button link", hint: "https://..." },
];

const EMPTY: Brief = { campaign: "", offering: "", audience: "", keyMessage: "", proof: "", ctaLabel: "", ctaUrl: "" };
const secondsSince = (t: number) => (Date.now() - t) / 1000;

export default function Generator() {
  const [brief, setBrief] = useState<Brief>(EMPTY);
  const [passcode, setPasscode] = useState("");
  const [participantCode, setParticipantCode] = useState("");
  const [page, setPage] = useState<PageContent | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  // Study timing: the clock starts at the first keystroke in the brief.
  const startedAt = useRef<number | null>(null);
  const generateSeconds = useRef(0);

  function update(name: keyof Brief, value: string) {
    startedAt.current ??= Date.now();
    setBrief((b) => ({ ...b, [name]: value }));
  }

  function onGenerate(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    startTransition(async () => {
      const result = await generatePage(brief, passcode);
      if (!result.ok) return setMessage(result.error);
      generateSeconds.current = secondsSince(startedAt.current ?? Date.now());
      setPage(result.data);
    });
  }

  function onSave() {
    if (!page) return;
    startTransition(async () => {
      const result = await saveDraft(
        brief,
        page,
        { participantCode, secondsToGenerate: generateSeconds.current, secondsToSave: secondsSince(startedAt.current ?? Date.now()) },
        passcode,
      );
      setMessage(result.ok ? `Saved as a draft. Review and publish it in the Studio (/studio). Slug: ${result.data.slug}` : result.error);
    });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[400px_1fr]">
      <form onSubmit={onGenerate} className="space-y-4 border-r border-slate-200 bg-slate-50 p-6">
        <h1 className="text-2xl font-extrabold text-navy">Landing page generator</h1>
        <p className="text-sm text-slate-600">Fill in the brief. The AI writes the page in the c3digitus style; you review it in Sanity before it goes live.</p>
        {FIELDS.map((f) => {
          const Input = f.long ? "textarea" : "input";
          return (
            <label key={f.name} className="block">
              <span className="text-sm font-semibold text-slate-800">
                {f.label}
                {f.optional && <span className="font-normal text-slate-500"> (optional)</span>}
              </span>
              <Input
                name={f.name}
                value={brief[f.name]}
                onChange={(e) => update(f.name, e.target.value)}
                required={!f.optional}
                type={f.name === "ctaUrl" ? "url" : undefined}
                rows={f.long ? 3 : undefined}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              {f.hint && <span className="text-xs text-slate-500">{f.hint}</span>}
            </label>
          );
        })}
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">Participant code <span className="font-normal text-slate-500">(study only)</span></span>
          <input value={participantCode} onChange={(e) => setParticipantCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-800">Passcode</span>
          <input type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} required className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
        </label>
        <button disabled={pending} className="w-full rounded-full bg-brand px-6 py-3 font-semibold text-white disabled:opacity-60">
          {pending ? "Working..." : page ? "Regenerate" : "Generate page"}
        </button>
        {page && (
          <button type="button" onClick={onSave} disabled={pending} className="w-full rounded-full border border-brand px-6 py-3 font-semibold text-brand disabled:opacity-60">
            Save draft to Sanity
          </button>
        )}
        <p role="status" className="text-sm text-slate-700">{message}</p>
      </form>

      <main aria-label="Preview" className="overflow-auto">
        {page ? (
          <LandingPage content={page} cta={{ label: brief.ctaLabel, url: brief.ctaUrl }} />
        ) : (
          <p className="p-10 text-slate-500">{pending ? "Writing your page. This usually takes under a minute." : "Your page preview will appear here."}</p>
        )}
      </main>
    </div>
  );
}
