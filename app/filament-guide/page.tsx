import type { Metadata } from "next";
import LeadForm from "@/components/filament-guide/LeadForm";
import { GuidePhoto, MaterialTileView } from "@/components/filament-guide/MaterialTiles";
import { loadLandingCopy } from "@/lib/filament-guide/copy";
import { landingCredits } from "@/lib/filament-guide/credits";
import { loadFilamentGuide } from "@/lib/filament-guide/guide-content";
import { CREDITS_NOTE, loadImageSources } from "@/lib/filament-guide/image-sources";
import { LANDING_PHOTO, MATERIAL_TILES } from "@/lib/filament-guide/material-visuals";
import { createPageMetadata } from "@/lib/seo";

const copy = loadLandingCopy();
const guide = loadFilamentGuide();
const credits = landingCredits(loadImageSources());
const URL_LINE = /^(Source|License): (https:\/\/\S+)$/;

export const metadata: Metadata = createPageMetadata({
  title: copy.metaTitle,
  description: copy.metaDescription,
  path: "/filament-guide",
  absoluteTitle: true,
});

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 flex-none" fill="none" stroke="#047857" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

function CreditLine({ line }: { line: string }) {
  const link = URL_LINE.exec(line);
  if (!link) return <p>{line}</p>;
  return (
    <p className="break-all">
      {link[1]}:{" "}
      <a href={link[2]} rel="noopener noreferrer license" className="text-primary underline underline-offset-2">
        {link[2]}
      </a>
    </p>
  );
}

const creditsLink = (
  <a href="#image-credits" className="text-xs font-semibold text-muted underline underline-offset-2 hover:text-primary">
    Image credits
  </a>
);

export default function FilamentGuidePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(900px_600px_at_88%_18%,rgba(37,99,235,0.10),transparent_60%),radial-gradient(700px_500px_at_10%_100%,rgba(245,158,11,0.10),transparent_60%),linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] pb-24 pt-28 md:pt-36">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-secondary-pill px-4 py-2 text-[13.5px] font-bold tracking-[0.02em] text-secondary-ink">
              Free PDF
            </p>
            <h1 className="mt-6 font-display text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-text sm:text-5xl lg:text-[3.25rem]">
              {copy.h1}
            </h1>
            <p className="mt-6 max-w-[620px] text-[17px] leading-relaxed text-muted sm:text-lg">
              {copy.intro}
            </p>
            <ul className="mt-8 space-y-3">
              {copy.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-[16px] leading-relaxed text-text">
                  <CheckIcon />
                  {benefit}
                </li>
              ))}
            </ul>

            <figure className="mt-10 rounded-card border border-border bg-[#F8FAFC] p-4">
              <div className="relative aspect-[1920/1546]">
                <GuidePhoto
                  file={LANDING_PHOTO}
                  alt="Shelves stocked with spools of 3D printing filament in many colors"
                  sizes="(min-width: 1280px) 640px, (min-width: 1024px) 52vw, 92vw"
                />
              </div>
            </figure>

            <div className="mt-10 rounded-card border border-border bg-background p-6 shadow-card">
              <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-primary">
                Inside the guide
              </h2>
              <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {guide.sections.map((section) => (
                  <li key={section.slug} className="flex gap-2 text-[15px] text-text">
                    <span className="w-6 flex-none font-display font-bold text-secondary-ink">
                      {section.number}.
                    </span>
                    {section.name}
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-[14px] text-muted">{guide.comparison.heading}</p>
            </div>
          </div>

          <div className="min-w-0 lg:pt-2">
            <div className="rounded-card border border-border bg-background p-6 shadow-card sm:p-8">
              <LeadForm
                fields={copy.fields}
                submitLabel={copy.submitLabel}
                privacyLine={copy.privacyLine}
                successMessage={copy.successMessage}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 md:py-20" aria-labelledby="materials-heading">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <h2 id="materials-heading" className="font-display text-2xl font-extrabold tracking-[-0.02em] text-text sm:text-3xl">
            Materials in the guide
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MATERIAL_TILES.map((tile) => (
              <li key={tile.key} className="h-full">
                <MaterialTileView tile={tile} comparison={guide.comparison} />
              </li>
            ))}
          </ul>
          <p className="mt-6">{creditsLink}</p>
        </div>
      </section>

      <section id="image-credits" className="border-t border-border bg-surface py-12" aria-labelledby="image-credits-heading">
        <div className="mx-auto max-w-7xl px-5 text-[13px] leading-relaxed text-muted sm:px-6">
          <h2 id="image-credits-heading" className="font-display text-base font-bold text-text">
            Image credits
          </h2>
          <p className="mt-2">{CREDITS_NOTE}</p>
          <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {credits.map((credit) => (
              <li key={credit.file} data-credit-file={credit.file}>
                <p className="font-semibold text-text">
                  {credit.title} ({credit.file})
                </p>
                {credit.lines.map((line) => (
                  <CreditLine key={line} line={line} />
                ))}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
