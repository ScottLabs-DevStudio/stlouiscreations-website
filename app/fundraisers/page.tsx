import { Metadata } from "next";
import Link from "next/link";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import CtaPanel from "@/components/ui/CtaPanel";
import TextLink from "@/components/ui/TextLink";
import { StampedPageHero } from "@/components/brand/BrandVisuals";
import { businessFacts, contactLinks, siteConfig } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Fundraiser Products in St. Louis",
  description:
    "Engraved fundraiser products for schools, teams, clubs, and nonprofits in St. Louis, MO / St. Louis Metro. Bottles, wood and slate gifts, awards.",
  path: "/fundraisers",
  keywords: [
    "fundraiser products St. Louis",
    "school fundraiser products",
    "team fundraiser products",
    "engraved fundraiser products",
    "nonprofit fundraiser items",
  ],
});

const fundraiserOptions = [
  {
    title: "Water Bottles & Accessories",
    description:
      "Engraved water bottles, drinkware, and useful accessories for team, school, and nonprofit campaigns. Add names, logos, and sponsor marks.",
    href: "/fundraisers/water-bottles-accessories",
  },
  {
    title: "Wood & Slate Gifts",
    description:
      "Coasters, boards, and home goods for donor gifts and fundraiser sales. These work well for premium fundraiser tiers and appreciation events.",
    href: "/shop?category=wood-slate",
  },
  {
    title: "Awards & Recognition",
    description:
      "Plaques, medals, and recognition pieces for tournaments, banquets, and sponsor appreciation.",
    href: "/catalogs",
  },
];

const steps = [
  "Choose products and quantities.",
  "Send artwork, names, or sponsor details.",
  "Approve the proof before production.",
  "Receive finished items ready to sell or distribute.",
];

export default function FundraisersPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="Fundraisers"
          heading="Fundraiser Products for St. Louis Schools, Teams, and Nonprofits"
          source="material-craft"
          visualLabel="Fundraiser Products"
          visualCaption={siteConfig.serviceArea}
          actions={
            <>
              <GlowButton href="/contact" variant="primary">
                Start a Fundraiser Quote
              </GlowButton>
              <GlowButton href="/shop?category=fundraiser" variant="outline">
                Browse Fundraiser Items
              </GlowButton>
            </>
          }
        >
          <p>
            Engraved fundraiser products for schools, teams, clubs, nonprofits,
            and local groups across St. Louis, MO / St. Louis Metro. Choose your
            products and quantities, send the artwork, approve a proof, and
            receive finished items ready to sell or distribute.
          </p>
        </StampedPageHero>

        <FadeUpSection>
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Fundraiser Product Categories
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            See how names, logos, and artwork are applied on our{" "}
            <TextLink href="/services#engraving">laser engraving services</TextLink>{" "}
            page.
          </p>
        </FadeUpSection>

        <div className="mt-8 mb-20 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {fundraiserOptions.map((option, index) => (
            <FadeUpSection key={option.title} delay={index * 0.08}>
              <Link
                href={option.href}
                className="group block h-full rounded-card border border-border bg-background p-8 shadow-card transition-colors hover:border-primary"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-tint font-display text-lg font-extrabold text-primary">
                  {index + 1}
                </span>
                <h3 className="mt-5 font-display text-2xl font-extrabold transition-colors group-hover:text-primary">
                  {option.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-muted">
                  {option.description}
                </p>
              </Link>
            </FadeUpSection>
          ))}
        </div>

        <FadeUpSection>
          <div className="rounded-card border border-border bg-surface p-8 md:p-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              How a Fundraiser Order Works
            </h2>
            <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-4 rounded-card border border-border bg-background p-5"
                >
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-primary font-display text-sm font-extrabold text-white">
                    {index + 1}
                  </span>
                  <span className="text-[15px] font-medium text-text">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </FadeUpSection>

        <CtaPanel
          className="mt-20"
          heading="Planning a Fundraiser?"
          actions={
            <GlowButton href="/contact" variant="primary">
              Start a Fundraiser Quote
            </GlowButton>
          }
        >
          <p>
            Tell us about your group, your deadline, and what you want to sell or
            give away. Send details through the quote form, email{" "}
            <TextLink href={`mailto:${contactLinks.email}`}>{contactLinks.email}</TextLink>
            , or call{" "}
            <TextLink href={businessFacts.phone.href}>{businessFacts.phone.display}</TextLink>.
          </p>
        </CtaPanel>
      </div>
    </div>
  );
}
