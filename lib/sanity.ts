import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "rb4bi87t";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = "2026-12-01";

// Read-only, published content only: drafts never reach the public page.
export const readClient = createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" });

// Server-only: the token must never be exposed to the browser (no NEXT_PUBLIC_ prefix).
export function writeClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) throw new Error("SANITY_API_WRITE_TOKEN is not set");
  return createClient({ projectId, dataset, apiVersion, useCdn: false, token });
}
