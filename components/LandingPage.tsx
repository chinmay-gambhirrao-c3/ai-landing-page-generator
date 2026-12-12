import Image from "next/image";
import type { PageContent } from "@/lib/page";

type Props = { content: PageContent; cta: { label: string; url: string } };

function CtaButton({ cta }: Pick<Props, "cta">) {
  return (
    <a
      href={cta.url}
      className="inline-block rounded-full bg-white px-7 py-3 font-semibold text-brand hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {cta.label}
    </a>
  );
}

export default function LandingPage({ content: c, cta }: Props) {
  return (
    <div className="bg-white text-slate-800">
      <header className="bg-navy px-6 pt-6">
        <div className="mx-auto max-w-4xl">
          <Image src="/logo-white.png" alt="c3digitus" width={48} height={48} className="h-10 w-auto" />
        </div>
      </header>

      <section className="bg-navy px-6 pb-20 pt-14 text-white">
        <div className="mx-auto max-w-4xl">
          {c.hero.eyebrow && <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-sky-300">{c.hero.eyebrow}</p>}
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">{c.hero.headline}</h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-200">{c.hero.subheadline}</p>
          <div className="mt-10"><CtaButton cta={cta} /></div>
        </div>
      </section>

      {c.proofPoints.length > 0 && (
        <section aria-label="Key figures" className="bg-brand px-6 py-10 text-white">
          <dl className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 md:grid-cols-4">
            {c.proofPoints.map((p, i) => (
              <div key={i}>
                <dt className="sr-only">{p.label}</dt>
                <dd className="text-3xl font-extrabold">{p.value}</dd>
                <dd className="text-sm text-slate-200">{p.label}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-navy">{c.benefits.heading}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {c.benefits.items.map((b, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold text-brand">{b.title}</h3>
                <p className="mt-3 text-slate-600">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-navy">{c.process.heading}</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {c.process.steps.map((s, i) => (
              <li key={i} className="rounded-2xl bg-white p-6">
                <span className="text-sm font-bold text-accent">Step {i + 1}</span>
                <h3 className="mt-2 text-lg font-bold text-navy">{s.title}</h3>
                <p className="mt-3 text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {c.faq.length > 0 && (
        <section className="px-6 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold text-navy">Frequently asked questions</h2>
            <div className="mt-8 divide-y divide-slate-200">
              {c.faq.map((f, i) => (
                <details key={i} className="py-4">
                  <summary className="cursor-pointer font-semibold text-navy">{f.question}</summary>
                  <p className="mt-3 text-slate-600">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-navy px-6 py-20 text-center text-white">
        <h2 className="text-3xl font-bold">{c.finalCta.heading}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-slate-200">{c.finalCta.text}</p>
        <div className="mt-8"><CtaButton cta={cta} /></div>
      </section>
    </div>
  );
}
