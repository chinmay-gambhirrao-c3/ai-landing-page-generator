"use client";

import { useState } from "react";
import { generatePage } from "../actions";
import { EVAL_BRIEFS, measure } from "@/lib/evaluate";

type Row = Record<string, string | number>;
const MODES = ["guarded", "baseline"] as const;

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
}

const csv = (rows: Row[]) => {
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
};

export default function EvalRunner() {
  const [passcode, setPasscode] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [outputs, setOutputs] = useState<unknown[]>([]);
  const [status, setStatus] = useState("");
  const [running, setRunning] = useState(false);
  const total = EVAL_BRIEFS.length * MODES.length;

  async function run() {
    setRunning(true);
    const done: Row[] = [], raw: unknown[] = [];
    for (const [i, brief] of EVAL_BRIEFS.entries()) {
      // Alternate which condition goes first so drift in API speed affects both equally.
      for (const mode of i % 2 ? [...MODES].reverse() : MODES) {
        setStatus(`Running ${done.length + 1} of ${total}: brief ${i + 1}, ${mode}`);
        const start = performance.now();
        let result = await generatePage(brief, passcode, mode);
        if (!result.ok && result.error === "Wrong passcode.") { setStatus("Wrong passcode."); setRunning(false); return; }
        if (!result.ok) result = await generatePage(brief, passcode, mode); // one retry
        const seconds = Math.round((performance.now() - start) / 100) / 10;
        const base = { brief_id: i + 1, campaign: brief.campaign, has_proof: brief.proof ? 1 : 0, mode, seconds };
        done.push(result.ok ? { ...base, ok: 1, error: "", ...measure(brief, result.data) } : { ...base, ok: 0, error: result.error });
        raw.push({ brief_id: i + 1, mode, brief, output: result.ok ? result.data : null });
        setRows([...done]);
        setOutputs([...raw]);
      }
    }
    setStatus(`Finished: ${done.filter((r) => r.ok).length} of ${total} succeeded. Download both files.`);
    setRunning(false);
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-2xl font-extrabold text-navy">Evaluation run</h1>
      <p className="text-sm text-slate-600">
        Generates a page for each of {EVAL_BRIEFS.length} test briefs with the guarded prompt and with a plain baseline prompt ({total} pages), and measures each one.
        It takes about 30 to 40 minutes. Keep this tab open until it finishes.
      </p>
      <div className="flex gap-3">
        <input type="password" placeholder="Passcode" aria-label="Passcode" value={passcode} onChange={(e) => setPasscode(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button onClick={run} disabled={running || !passcode} className="rounded-full bg-brand px-6 py-2 font-semibold text-white disabled:opacity-50">
          {running ? "Running…" : "Start"}
        </button>
        <button onClick={() => download("evaluation_results.csv", csv(rows), "text/csv")} disabled={!rows.length} className="rounded-full border border-brand px-6 py-2 font-semibold text-brand disabled:opacity-50">
          Download results (CSV)
        </button>
        <button onClick={() => download("evaluation_outputs.json", JSON.stringify(outputs, null, 2), "application/json")} disabled={!outputs.length} className="rounded-full border border-brand px-6 py-2 font-semibold text-brand disabled:opacity-50">
          Download pages (JSON)
        </button>
      </div>
      <p role="status" className="text-sm text-slate-700">{status}</p>
      {rows.length > 0 && (
        <table className="w-full text-left text-xs">
          <thead><tr>{["brief_id", "mode", "ok", "seconds", "unsupported_numbers", "hype_words", "flesch", "seo_ok", "structure_ok", "proof_ok"].map((c) => <th key={c} className="border-b p-1">{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{["brief_id", "mode", "ok", "seconds", "unsupported_numbers", "hype_words", "flesch", "seo_ok", "structure_ok", "proof_ok"].map((c) => <td key={c} className="border-b p-1">{r[c] ?? ""}</td>)}</tr>)}</tbody>
        </table>
      )}
    </main>
  );
}
