import { Suspense } from "react";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import LandingPage from "@/components/LandingPage";
import { readClient } from "@/lib/sanity";
import type { PageContent } from "@/lib/page";

type Doc = { content: PageContent; cta: { label: string; url: string } };

async function getPage(slug: string) {
  "use cache";
  cacheLife("minutes");
  return readClient.fetch<Doc | null>(`*[_type == "landingPage" && slug.current == $slug][0]{content, cta}`, { slug });
}

async function PublishedPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return (
    <>
      <title>{page.content.seoTitle}</title>
      <meta name="description" content={page.content.seoDescription} />
      <LandingPage content={page.content} cta={page.cta} />
    </>
  );
}

export default function Page(props: PageProps<"/p/[slug]">) {
  return (
    <Suspense fallback={null}>
      <PublishedPage params={props.params} />
    </Suspense>
  );
}
