import GlowButton from "@/components/ui/GlowButton";
import HeroIllustration from "@/components/home/HeroIllustration";

const heroPoints = [
  "Proof before production",
  "8 material families",
  "Serving the St. Louis Metro",
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background pt-32 pb-20 md:pt-36 md:pb-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-tint px-4 py-2 text-[13.5px] font-semibold text-text">
              <span className="h-2 w-2 flex-none rounded-full bg-secondary" aria-hidden="true" />
              Corporate Gifts, Fundraisers, and Bulk Orders
            </p>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-text sm:text-5xl lg:text-[3.6rem]">
              Laser Engraving for{" "}
              <span className="box-decoration-clone bg-[linear-gradient(transparent_64%,rgba(245,158,11,0.28)_64%,rgba(245,158,11,0.28)_92%,transparent_92%)] text-primary">
                Corporate Gifts and Fundraisers
              </span>{" "}
              in St. Louis
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              St. Louis Creations produces engraved corporate gifts, fundraiser
              products, and bulk orders for businesses and organizations across
              St. Louis, MO / St. Louis Metro. Send your artwork and quantities,
              approve the proof, and we handle the production.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <GlowButton href="/contact" variant="primary">
                Start a Quote
              </GlowButton>
              <GlowButton href="/shop" variant="outline">
                Browse the Shop
              </GlowButton>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {heroPoints.map((point) => (
                <li key={point} className="flex items-center gap-2 text-sm font-semibold text-text">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none" fill="none" stroke="#047857" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5L20 7" />
                  </svg>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="mx-auto w-full max-w-xl lg:max-w-none">
            <HeroIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}
