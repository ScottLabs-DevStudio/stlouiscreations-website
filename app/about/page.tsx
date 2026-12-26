import { Metadata } from "next";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import CtaPanel from "@/components/ui/CtaPanel";
import TextLink from "@/components/ui/TextLink";
import { BrandHeroPanel, StampedPageHero } from "@/components/brand/BrandVisuals";
import { siteConfig } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "About Our Veteran-Owned Studio",
  description:
    "St. Louis Creations is a veteran-owned studio in St. Louis, MO producing corporate gifts, fundraiser products, and bulk engraved orders.",
  path: "/about",
  keywords: [
    "St. Louis Creations",
    "veteran-owned business St. Louis",
    "corporate gifts St. Louis",
    "fundraiser products St. Louis",
  ],
});

const values = [
  {
    title: "Proof Before Production",
    description:
      "You approve the proof before the order is made, so names, spellings, logos, and layout are confirmed first.",
  },
  {
    title: "Clear Details",
    description:
      "Send the product, quantity, artwork, and deadline, and we confirm the fit before production.",
  },
  {
    title: "Real Materials",
    description:
      "Acrylic, wood, glass, metal, leather, stone, slate and tile, fabric, and rubber, matched to the use and the budget.",
  },
  {
    title: "Built for Quantity",
    description:
      "Corporate gift programs, award orders, and fundraiser runs, with names and sponsor details organized from proof to finished order.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="About the Studio"
          heading="A Veteran-Owned Studio for Corporate Gifts and Fundraisers in St. Louis"
          source="local-maker"
          visualLabel="Veteran-Owned Studio"
          visualCaption={siteConfig.serviceArea}
          className="mb-20"
        >
          <p>
            St. Louis Creations is a veteran-owned studio in St. Louis, MO. We
            produce corporate gifts, fundraiser products, and bulk engraved
            orders for businesses, schools, teams, and organizations across the
            St. Louis Metro.
          </p>
        </StampedPageHero>

        <FadeUpSection>
          <div className="mb-20 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="mb-6 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                Our Story
              </h2>
              <div className="space-y-4 leading-relaxed text-muted">
                <p>
                  St. Louis Creations works with businesses and groups that need
                  engraved products in quantity: corporate gifts, awards and
                  recognition pieces, branded drinkware, donor gifts, and
                  fundraiser products.
                </p>
                <p>
                  You send the artwork, product or material, quantity, and
                  deadline. We prepare a proof, you approve it, and the order
                  goes into production. The goal on every order is the same: a
                  finished product that matches what you approved.
                </p>
                <p className="font-display font-bold italic text-text">
                  {siteConfig.tagline}
                </p>
                <p>
                  Most of what we produce carries a name, a logo, or a message.
                  Our{" "}
                  <TextLink href="/services#engraving">
                    laser engraving, marking, and etching services
                  </TextLink>{" "}
                  page explains how that work fits corporate, fundraiser, and
                  bulk orders.
                </p>
              </div>
            </div>

            <BrandHeroPanel
              source="material-craft"
              label="St. Louis, MO"
              caption={siteConfig.tagline}
              className="sm:aspect-[4/3]"
            />
          </div>
        </FadeUpSection>

        <FadeUpSection className="mb-20">
          <h2 className="mb-10 text-center font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            What the Brand Stands For
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, i) => (
              <FadeUpSection key={value.title} delay={i * 0.1}>
                <div className="h-full rounded-card border border-border bg-surface p-7">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tint font-display text-lg font-extrabold text-primary">
                    {i + 1}
                  </span>
                  <h3 className="mb-3 mt-4 font-display text-lg font-extrabold">
                    {value.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-muted">
                    {value.description}
                  </p>
                </div>
              </FadeUpSection>
            ))}
          </div>
        </FadeUpSection>

        <CtaPanel
          heading="Let's Work Together"
          actions={
            <GlowButton href="/contact" variant="primary">
              Get in Touch
            </GlowButton>
          }
        >
          <p>
            Planning a corporate gift program, a fundraiser, or a bulk award
            order? Tell us what you need and when you need it.
          </p>
        </CtaPanel>
      </div>
    </div>
  );
}
