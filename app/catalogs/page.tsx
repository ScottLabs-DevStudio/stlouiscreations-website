import { Metadata } from "next";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import TextLink from "@/components/ui/TextLink";
import CtaPanel from "@/components/ui/CtaPanel";
import { StampedPageHero } from "@/components/brand/BrandVisuals";
import { siteConfig } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Corporate Gift and Award Catalogs",
  description:
    "Browse bulk order catalogs from St. Louis Creations: drinkware, sports and corporate awards, crystal and glass, leatherette, and personalized gifts.",
  path: "/catalogs",
  keywords: [
    "corporate gift catalogs",
    "award catalogs",
    "drinkware catalogs",
    "fundraiser product catalogs",
    "bulk order catalogs",
  ],
});

const catalogs = [
  {
    title: "Sports Awards",
    description: "Awards, plaques, medals, and recognition pieces for teams, leagues, schools, and events, with team names and sponsor marks.",
    href: "https://online.flippingbook.com/view/74396436/",
  },
  {
    title: "Drinkware",
    description: "Tumblers, mugs, and bottles for corporate gifts and fundraiser product lines, with a company logo, team name, or sponsor mark.",
    href: "https://premierdrinkware.com",
  },
  {
    title: "Crystal & Glass",
    description: "Crystal and glass awards for recognition, milestones, retirements, and corporate gifting.",
    href: "https://premiercrystal.com",
  },
  {
    title: "Leatherette Gifts",
    description: "Leatherette portfolios, journals, and accessories for employee gifts and volunteer appreciation, personalized with a name or logo.",
    href: "https://premierleathergifts.com",
  },
  {
    title: "Personalized Gifts",
    description: "Gifts personalized with names, dates, and messages, including donor gifts and recognition pieces for a group.",
    href: "https://premierpersonalizedgifts.com",
  },
  {
    title: "Corporate Awards",
    description: "Business awards, executive gifts, plaques, and recognition products for annual programs and repeat orders.",
    href: "https://premiercorporateawards.com",
  },
];

export default function CatalogsPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="Product Catalogs"
          heading="Catalogs for Corporate Gifts, Awards, and Fundraisers"
          source="local-maker"
          visualLabel="Proof Before Production"
          visualCaption={siteConfig.serviceArea}
        >
          <p>
            These six catalogs group awards, drinkware, crystal, glass,
            leatherette, and gift products that St. Louis Creations can source
            and engrave for corporate buyers, fundraiser organizers, and event
            planners. Pick your items, set your quantities, and send the details
            through the quote form. Each order is confirmed with a proof before
            production.
          </p>
        </StampedPageHero>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {catalogs.map((catalog, index) => (
            <FadeUpSection key={catalog.title} delay={index * 0.05}>
              <a
                href={catalog.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block h-full rounded-card border border-border bg-background p-7 shadow-card transition-colors hover:border-primary"
              >
                <span className="text-primary text-xs font-display font-extrabold uppercase tracking-[0.12em]">
                  Catalog {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display text-2xl font-extrabold mt-4 group-hover:text-primary transition-colors">
                  {catalog.title}
                </h2>
                <p className="text-muted text-sm leading-relaxed mt-4">
                  {catalog.description}
                </p>
                <p className="mt-8 font-display text-sm font-bold text-primary">
                  Open Catalog
                </p>
              </a>
            </FadeUpSection>
          ))}
        </div>

        <FadeUpSection className="mt-16 rounded-card border border-border bg-surface p-8 md:p-10">
          <p className="text-lg leading-relaxed text-muted">
            Many items in these catalogs can carry a name, logo, or sponsor mark.
            For how artwork and proofs work on bulk orders, see our{" "}
            <TextLink href="/services#engraving">laser engraving services in St. Louis</TextLink>.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Prefer to browse individual items first? Visit{" "}
            <TextLink href="/shop">the shop</TextLink>.
          </p>
        </FadeUpSection>

        <CtaPanel
          className="mt-16"
          heading="Found something you like?"
          actions={
            <>
              <GlowButton href="/contact" variant="primary">
                Request Catalog Quote
              </GlowButton>
              <GlowButton href="/shop" variant="outline">
                Shop Products
              </GlowButton>
            </>
          }
        >
          <p>
            Send the item name, quantity, artwork, personalization details, and
            deadline. We&apos;ll confirm availability, pricing, and the best way
            to personalize it.
          </p>
        </CtaPanel>
      </div>
    </div>
  );
}
