import type { CSSProperties } from "react";
import GlowButton from "@/components/ui/GlowButton";
import HeroArt, { HeroArtPreload } from "@/components/home/HeroArt";
import { contactLinks } from "@/lib/constants";
import { loadHeroCopy } from "@/lib/filament-guide/copy";

/** Approved hero copy from `content/filament-guide/copy/hero.md`, validated at build time. */
export const heroCopy = loadHeroCopy();

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none" fill="none" stroke="#047857" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

/** The copy column's right edge stays at 40% of the viewport, over the render's clean studio area. */
const copyWidth = {
  "--hero-copy-width": "calc(40vw - max(24px, (100vw - 1280px) / 2 + 24px))",
} as CSSProperties;

/** Splits off the last two words so the H1 keeps the Option A gold underline accent. */
function splitAccent(text: string) {
  const words = text.split(" ");
  if (words.length < 4) return { lead: "", accent: text };
  return { lead: words.slice(0, -2).join(" "), accent: words.slice(-2).join(" ") };
}

/**
 * Below xl the column reads H1, subhead, proof chips, CTAs, then the 4:5
 * render, so both CTAs sit above a 390x844 fold. At xl the CTAs move above
 * the chips and the render fills the section behind the column.
 */
export default function HeroSection() {
  const accent = splitAccent(heroCopy.h1);
  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(900px_600px_at_88%_18%,rgba(37,99,235,0.10),transparent_60%),radial-gradient(700px_500px_at_70%_100%,rgba(245,158,11,0.10),transparent_60%),linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] pb-16 pt-28 md:pb-24 md:pt-36 xl:flex xl:min-h-[min(56.25vw,960px)] xl:items-center xl:bg-none xl:pb-20">
      <HeroArtPreload />
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6">
        <div style={copyWidth} className="flex min-w-0 flex-col xl:w-[var(--hero-copy-width)]">
          <p className="inline-flex max-w-full items-center gap-2.5 self-start rounded-full border border-[#FDE68A] bg-secondary-pill py-2 pl-2.5 pr-4 text-[13.5px] font-bold tracking-[0.02em] text-secondary-ink">
            <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-secondary" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-[13px] w-[13px]" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                <circle cx="12" cy="9.5" r="2.4" />
              </svg>
            </span>
            St. Louis, MO / St. Louis Metro
          </p>

          <h1 className="mt-6 font-display text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] text-text sm:text-5xl xl:text-[3.25rem] xl:leading-[1.05]">
            {accent.lead ? `${accent.lead} ` : null}
            <span className="whitespace-nowrap bg-[linear-gradient(transparent_66%,rgba(245,158,11,0.32)_66%,rgba(245,158,11,0.32)_90%,transparent_90%)] text-primary">
              {accent.accent}
            </span>
          </h1>

          <p className="mt-6 max-w-[620px] text-[17px] leading-relaxed text-muted sm:text-lg">
            {heroCopy.subhead}
          </p>

          <ul className="order-1 mt-8 flex flex-wrap gap-2.5 border-t border-border pt-6 xl:order-2">
            {heroCopy.proofChips.map((chip) => (
              <li
                key={chip}
                className="flex items-center gap-2 rounded-full border border-border bg-background py-2 pl-3 pr-4 font-display text-[14px] font-bold leading-snug text-text shadow-[0_6px_16px_-10px_rgba(15,23,42,0.25)]"
              >
                <CheckIcon />
                {chip}
              </li>
            ))}
          </ul>

          <div className="order-2 mt-8 grid grid-cols-2 gap-3 sm:flex sm:gap-3.5 xl:order-1">
            <GlowButton href={contactLinks.quote} variant="primary" className="px-3 text-[15px] sm:px-7 sm:text-[17px]">
              Start a Quote
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </GlowButton>
            <GlowButton href="/shop" variant="ghost" className="px-3 text-[15px] sm:px-7 sm:text-[17px]">
              Browse the Shop
            </GlowButton>
          </div>

          <HeroArt />
        </div>
      </div>
    </section>
  );
}
