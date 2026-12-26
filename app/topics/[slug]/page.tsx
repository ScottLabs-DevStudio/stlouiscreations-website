import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import SectionLabel from "@/components/ui/SectionLabel";
import JsonLd from "@/components/seo/JsonLd";
import { absoluteUrl, createPageMetadata, getFaqJsonLd } from "@/lib/seo";
import { getTopicHubBySlug, topicHubs } from "@/lib/topic-hubs";

interface PageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return topicHubs.map((hub) => ({ slug: hub.slug }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const hub = getTopicHubBySlug(params.slug);
  if (!hub) {
    return { title: "Topic Not Found" };
  }

  return createPageMetadata({
    title: hub.title,
    description: hub.description,
    path: `/topics/${hub.slug}`,
  });
}

export default function TopicHubPage({ params }: PageProps) {
  const hub = getTopicHubBySlug(params.slug);
  if (!hub) notFound();

  const pageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: hub.title,
    description: hub.description,
    url: absoluteUrl(`/topics/${hub.slug}`),
    inLanguage: "en-US",
    mainEntity: {
      "@type": "Question",
      name: hub.title,
      acceptedAnswer: {
        "@type": "Answer",
        text: hub.answer,
      },
    },
  };

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <JsonLd data={pageJsonLd} />
      <JsonLd data={getFaqJsonLd(hub.faqs)} />
      <article className="max-w-4xl mx-auto px-6">
        <FadeUpSection>
          <nav className="mb-8 text-sm text-muted">
            <Link href="/topics" className="hover:text-primary transition-colors">
              Topic Guides
            </Link>
            <span className="mx-2">/</span>
            <span className="text-text">{hub.title}</span>
          </nav>

          <SectionLabel>{hub.eyebrow}</SectionLabel>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mt-5">
            {hub.title}
          </h1>
          <p className="text-muted text-lg leading-relaxed mt-6 max-w-3xl">
            {hub.description}
          </p>
        </FadeUpSection>

        <FadeUpSection className="mt-12 rounded-card bg-surface border border-border p-7 md:p-9">
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            What should buyers know about {hub.title}?
          </h2>
          <p className="text-muted leading-relaxed mt-4">
            {hub.answer}
          </p>
        </FadeUpSection>

        {hub.evidenceBlocks ? (
          <div className="mt-8 grid grid-cols-1 gap-5">
            {hub.evidenceBlocks.map((block) => (
              <FadeUpSection
                key={block.title}
                className="rounded-card bg-surface border border-border p-7"
              >
                <h2 className="font-display text-2xl font-bold">
                  {block.title}
                </h2>
                <p className="text-muted leading-relaxed mt-4">{block.body}</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
                  {block.facts.map((fact) => (
                    <li
                      key={fact}
                      className="border border-border bg-background/40 p-4 text-sm text-muted leading-relaxed"
                    >
                      {fact}
                    </li>
                  ))}
                </ul>
              </FadeUpSection>
            ))}
          </div>
        ) : null}

        {hub.comparisonTables ? (
          <div className="mt-10 space-y-6">
            {hub.comparisonTables.map((table) => (
              <FadeUpSection
                key={table.title}
                className="rounded-card bg-surface border border-border p-7"
              >
                <h2 className="font-display text-2xl md:text-3xl font-bold">
                  {table.title}
                </h2>
                <p className="text-muted leading-relaxed mt-4">
                  {table.description}
                </p>
                <div className="mt-6 overflow-x-auto">
                  <table className="min-w-[760px] w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="w-44 py-3 pr-4 text-text font-display">
                          Option
                        </th>
                        {table.columns.map((column) => (
                          <th
                            key={column}
                            className="py-3 px-4 text-text font-display"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row) => (
                        <tr key={row.label} className="border-b border-border">
                          <th
                            scope="row"
                            className="align-top py-4 pr-4 text-text font-semibold"
                          >
                            {row.label}
                          </th>
                          {row.cells.map((cell, index) => (
                            <td
                              key={`${row.label}-${table.columns[index]}`}
                              className="align-top py-4 px-4 text-muted leading-relaxed"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {table.note ? (
                  <p className="text-muted leading-relaxed mt-5 text-sm">
                    {table.note}
                  </p>
                ) : null}
              </FadeUpSection>
            ))}
          </div>
        ) : null}

        <div className="mt-14 space-y-12">
          {hub.sections.map((section) => (
            <FadeUpSection key={section.title}>
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                {section.title}
              </h2>
              <p className="text-muted leading-relaxed mt-4">{section.body}</p>
              {section.bullets ? (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="rounded-card bg-surface border border-border p-4 text-sm text-muted leading-relaxed"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
            </FadeUpSection>
          ))}
        </div>

        <FadeUpSection className="mt-14">
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            Related St. Louis Creations Pages
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            {hub.proofPages ? (
              <>
                <Link
                  href={`/topics/${hub.slug}/faq`}
                  className="rounded-card bg-surface border border-border p-4 text-sm text-primary hover:border-primary transition-colors"
                >
                  {hub.proofPages.faq.title}
                </Link>
                <Link
                  href={`/topics/${hub.slug}/use-case`}
                  className="rounded-card bg-surface border border-border p-4 text-sm text-primary hover:border-primary transition-colors"
                >
                  {hub.proofPages.useCase.title}
                </Link>
              </>
            ) : null}
            {hub.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-card bg-surface border border-border p-4 text-sm text-primary hover:border-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </FadeUpSection>

        <FadeUpSection className="mt-14">
          <h2 className="font-display text-2xl md:text-3xl font-bold">FAQ</h2>
          <div className="space-y-4 mt-6">
            {hub.faqs.map((faq) => (
              <div key={faq.q} className="rounded-card bg-surface border border-border p-5">
                <h3 className="font-display font-bold">{faq.q}</h3>
                <p className="text-muted leading-relaxed mt-3">{faq.a}</p>
              </div>
            ))}
          </div>
        </FadeUpSection>

        <FadeUpSection className="mt-16 pt-12 border-t border-border text-center">
          <h2 className="font-display text-3xl font-bold mb-4">
            Ready to plan a project?
          </h2>
          <p className="text-muted mb-6">
            Send the use case, material, quantity, deadline, and artwork or
            model files so the quote can be reviewed against the real job.
          </p>
          <GlowButton href="/contact" variant="primary">
            Request a Quote
          </GlowButton>
        </FadeUpSection>
      </article>
    </div>
  );
}
