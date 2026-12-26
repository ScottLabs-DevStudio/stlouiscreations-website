import Image from "next/image";
import GlowButton from "@/components/ui/GlowButton";

const trustItems = [
  {
    title: "Proof Before Production",
    detail: "You approve the proof before the order is made",
  },
  {
    title: "Corporate and Fundraiser Orders",
    detail: "For businesses, schools, teams, clubs, and nonprofits",
  },
  { title: "St. Louis, MO", detail: "Serving the St. Louis Metro" },
] as const;

export const heroShowcaseImage = {
  src: "/images/brand/hero-studio-daylight.webp",
  width: 1152,
  height: 864,
  alt: "Engraved tumblers, slate coasters, a wood and slate serving board, and a leatherette notebook on a pale stone surface in daylight",
} as const;

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-none" fill="none" stroke="#047857" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

function Callout({
  title,
  detail,
  tone,
  icon,
  className,
}: {
  title: string;
  detail: string;
  tone: string;
  icon: string;
  className: string;
}) {
  return (
    <div
      className={`absolute z-10 flex items-center gap-2.5 rounded-xl border border-border bg-background py-2 pl-2 pr-3 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.22)] sm:gap-3 sm:rounded-card sm:py-3 sm:pl-3 sm:pr-4 ${className}`}
    >
      <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-[10px] ${tone}`}>
        <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] sm:h-5 sm:w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={icon} />
        </svg>
      </span>
      <span className="min-w-0">
        <strong className="block whitespace-nowrap font-display text-[13px] font-bold text-text sm:text-[15px]">
          {title}
        </strong>
        <span className="block whitespace-nowrap text-[11.5px] text-muted sm:text-[12.5px]">
          {detail}
        </span>
      </span>
    </div>
  );
}

function HeroShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[600px] pb-11 pt-11 sm:pb-14 sm:pt-14 lg:max-w-none">
      <svg
        viewBox="0 0 100 115.5"
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[104%] w-auto -translate-x-1/2 -translate-y-1/2"
      >
        <defs>
          <linearGradient id="hero-hex-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#EFF6FF" />
            <stop offset="1" stopColor="#DBEAFE" />
          </linearGradient>
        </defs>
        <polygon points="50,0.5 99.5,29 99.5,86.5 50,115 0.5,86.5 0.5,29" fill="url(#hero-hex-fill)" stroke="#DBEAFE" />
        <polygon points="50,5 95.5,31.3 95.5,84.2 50,110.5 4.5,84.2 4.5,31.3" fill="none" stroke="rgba(245,158,11,0.55)" strokeWidth="0.6" />
      </svg>

      <div className="relative overflow-hidden rounded-[18px] border-[5px] border-white bg-white shadow-[0_30px_60px_-20px_rgba(15,23,42,0.28),0_6px_16px_rgba(15,23,42,0.08)] sm:rounded-[22px] sm:border-[6px]">
        <Image
          src={heroShowcaseImage.src}
          width={heroShowcaseImage.width}
          height={heroShowcaseImage.height}
          alt={heroShowcaseImage.alt}
          priority
          sizes="(min-width: 1280px) 580px, (min-width: 1024px) 45vw, (min-width: 640px) 600px, calc(100vw - 40px)"
          className="block h-auto w-full"
        />
      </div>

      <Callout
        title="Proof Before Production"
        detail="Review your logo proof first"
        tone="bg-success-tint text-success-ink"
        icon="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM14 3v6h6M9 15l2 2 4-4"
        className="left-0 top-1 sm:top-2"
      />
      <span className="absolute right-3 top-[62px] z-10 flex items-center gap-2 rounded-full bg-primary-hover px-3.5 py-2 font-display text-[12.5px] font-bold text-white shadow-[0_12px_26px_-8px_rgba(29,78,216,0.5)] sm:right-2 sm:top-5 sm:px-[18px] sm:py-2.5 sm:text-sm">
        <span className="h-2 w-2 rounded-full bg-secondary" aria-hidden="true" />
        Bulk Orders
      </span>
      <Callout
        title="Corporate and Fundraiser Orders"
        detail="Drinkware, awards, wood and slate"
        tone="bg-secondary-pill text-secondary-ink"
        icon="M21 8 12 3 3 8l9 5 9-5ZM3 8v8l9 5 9-5V8M12 13v8"
        className="bottom-1 right-0 sm:bottom-2"
      />
    </div>
  );
}

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(900px_600px_at_88%_18%,rgba(37,99,235,0.10),transparent_60%),radial-gradient(700px_500px_at_70%_100%,rgba(245,158,11,0.10),transparent_60%),linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_100%)] pb-16 pt-28 md:pb-24 md:pt-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center xl:grid-cols-[640px_minmax(0,1fr)]">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#FDE68A] bg-secondary-pill py-2 pl-2.5 pr-4 text-[13.5px] font-bold tracking-[0.02em] text-secondary-ink">
              <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-secondary" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-[13px] w-[13px]" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                  <circle cx="12" cy="9.5" r="2.4" />
                </svg>
              </span>
              St. Louis, MO / St. Louis Metro
            </p>

            <h1 className="mt-6 font-display text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] text-text sm:text-5xl lg:text-[3.5rem] lg:leading-[1.04] xl:text-[4rem]">
              Laser Engraving for{" "}
              <span className="whitespace-nowrap bg-[linear-gradient(transparent_66%,rgba(245,158,11,0.32)_66%,rgba(245,158,11,0.32)_90%,transparent_90%)] text-primary">
                Corporate Gifts
              </span>{" "}
              and Fundraisers in St.{"\u00A0"}Louis
            </h1>

            <p className="mt-6 max-w-[620px] text-[17px] leading-relaxed text-muted sm:text-lg lg:text-[19px]">
              St. Louis Creations produces engraved corporate gifts, fundraiser
              products, and bulk orders for businesses and organizations across
              St. Louis, MO / St. Louis Metro. Send your artwork and quantities,
              approve the proof, and we handle the production.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:gap-3.5">
              <GlowButton href="/contact" variant="primary" className="px-3 text-[15px] sm:px-7 sm:text-[17px]">
                Start a Quote
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </GlowButton>
              <GlowButton href="/shop" variant="ghost" className="px-3 text-[15px] sm:px-7 sm:text-[17px]">
                Browse the Shop
              </GlowButton>
            </div>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <HeroShowcase />
          </div>

          <ul className="grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)] sm:gap-0 lg:col-start-1 lg:row-start-2 lg:self-start">
            {trustItems.map((item) => (
              <li
                key={item.title}
                className="sm:border-l sm:border-border sm:px-5 sm:first:border-l-0 sm:first:pl-0"
              >
                <p className="flex items-start gap-2 font-display text-[14px] font-bold leading-snug text-text">
                  <CheckIcon />
                  {item.title}
                </p>
                <p className="mt-1 pl-6 text-[13.5px] leading-snug text-muted">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
