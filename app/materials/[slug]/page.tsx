import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import SectionLabel from "@/components/ui/SectionLabel";
import CtaPanel from "@/components/ui/CtaPanel";
import RichCopy from "@/components/ui/RichCopy";
import { materials } from "@/lib/constants";
import {
  getMaterialBySlug,
  getMaterialCopy,
  getMaterialImageSlug,
} from "@/lib/material-content";
import { createPageMetadata } from "@/lib/seo";

interface PageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return materials.map((material) => ({ slug: material.slug }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const material = getMaterialBySlug(params.slug);
  const copy = getMaterialCopy(params.slug);

  if (!material || !copy) {
    return { title: "Material Not Found" };
  }

  return createPageMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: `/materials/${material.slug}`,
    keywords: [
      `${material.name} engraving`,
      `${material.name} corporate gifts`,
      `${material.name} fundraiser products`,
      "St. Louis laser engraving",
    ],
  });
}

export default function MaterialDetailPage({ params }: PageProps) {
  const material = getMaterialBySlug(params.slug);
  const copy = getMaterialCopy(params.slug);

  if (!material || !copy) notFound();

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <nav className="mb-8 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/materials" className="hover:text-primary transition-colors">
            Materials
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text">{copy.label}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <FadeUpSection>
            <SectionLabel>{copy.eyebrow}</SectionLabel>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl md:leading-[1.08]">
              {copy.heading}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted">{copy.opener}</p>

            <div className="mt-10">
              <h2 className="mb-4 font-display text-xl font-extrabold">Common Uses</h2>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {copy.uses.map((use) => (
                  <li
                    key={use}
                    className="flex gap-3 rounded-card border border-border bg-surface px-4 py-3 text-sm text-text"
                  >
                    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-none" fill="none" stroke="#047857" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                    {use}
                  </li>
                ))}
              </ul>
            </div>
          </FadeUpSection>

          <FadeUpSection delay={0.15}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border bg-tint shadow-card">
              <Image
                src={`/images/materials/${getMaterialImageSlug(material)}.png`}
                alt={`${material.name} material sample`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </div>
          </FadeUpSection>
        </div>

        {copy.howWeWork ? (
          <FadeUpSection className="mt-16">
            <div className="grid grid-cols-1 gap-8 rounded-card border border-border bg-surface p-8 md:p-12 lg:grid-cols-[0.6fr_1fr]">
              <h2 className="font-display text-3xl font-extrabold tracking-tight">
                How We Work With {material.name}
              </h2>
              <div className="space-y-4 leading-relaxed text-muted">
                {copy.howWeWork.map((paragraph, i) => (
                  <p key={i}>
                    <RichCopy segments={paragraph} />
                  </p>
                ))}
              </div>
            </div>
          </FadeUpSection>
        ) : null}

        <CtaPanel
          className="mt-16"
          heading={copy.cta.heading}
          actions={
            <>
              <GlowButton href={copy.cta.primary.href} variant="primary">
                {copy.cta.primary.label}
              </GlowButton>
              <GlowButton href={copy.cta.secondary.href} variant="outline">
                {copy.cta.secondary.label}
              </GlowButton>
            </>
          }
        >
          <p>{copy.cta.body}</p>
        </CtaPanel>
      </div>
    </div>
  );
}
