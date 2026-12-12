import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Landing page generator",
  description: "Generate on-brand campaign landing pages from a brief, then review them in Sanity.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
