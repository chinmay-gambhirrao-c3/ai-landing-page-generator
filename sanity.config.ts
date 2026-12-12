"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./lib/sanity";
import { landingPage } from "./sanity/landingPage";

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  title: "Landing pages",
  plugins: [structureTool()],
  schema: { types: [landingPage] },
});
