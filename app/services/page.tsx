import { Metadata } from "next";
import Link from "next/link";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import CtaPanel from "@/components/ui/CtaPanel";
import TextLink from "@/components/ui/TextLink";
import { BrandHeroPanel, StampedPageHero } from "@/components/brand/BrandVisuals";
import { businessFacts, contactLinks, materials, siteConfig } from "@/lib/constants";
import JsonLd from "@/components/seo/JsonLd";
import { createPageMetadata, getServiceJsonLd } from "@/lib/seo";
import { topicHubs } from "@/lib/topic-hubs";

export const metadata: Metadata = createPageMetadata({
  title: "St. Louis Laser Engraving Services",
  description:
    "Laser Engraving, marking, and etching in St. Louis for bulk corporate gifts, awards, and fundraiser products. Serving St. Louis, MO / St. Louis Metro.",
  path: "/services",
  keywords: [
    "St. Louis laser engraving",
    "laser marking St. Louis",
    "etching St. Louis",
    "bulk corporate gifts St. Louis",
    "fundraiser products St. Louis",
  ],
});

const engravingMethods = [
  {
    title: "Laser engraving",
    body: "On wood, leather, slate, and acrylic, engraving adds names, logos, and artwork across the order. Typical pieces include plaques, boards, coasters, leather goods, display pieces, and fundraiser items.",
  },
  {
    title: "Laser marking",
    body: "Marking puts logos, names, and details on metal pieces such as drinkware, plaques, and small metal goods, with the same mark on every item.",
  },
  {
    title: "Etching",
    body: "Etching covers glass and crystal pieces for awards, donor gifts, and recognition.",
    link: { label: "Crystal and glass catalog", href: "/catalogs" },
  },
];

const orderSteps = [
  {
    title: "Choose the product.",
    body: "Pick items from the shop or a catalog, or tell us the product type and material you need.",
  },
  {
    title: "Bring the details.",
    body: "Send artwork, product or material, quantity, deadline, personalization data such as names and sponsor marks, and the intended use.",
  },
  {
    title: "Confirm the fit.",
    body: "We review the request, answer questions, and confirm the product, material, and engraving approach.",
  },
  {
    title: "Approve the proof.",
    body: "You review and approve the proof before production starts.",
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <JsonLd data={getServiceJsonLd()} />
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="Services"
          heading="Laser Engraving Services in St. Louis for Corporate Gifts and Bulk Orders"
          source="studio-precision"
          visualLabel="Proof Before Production"
          visualCaption="You approve the proof before the order is made"
          actions={
            <>
              <GlowButton href="/contact" variant="primary">
                Start a Quote
              </GlowButton>
              <GlowButton href="/materials" variant="outline">
                See Materials
              </GlowButton>
            </>
          }
        >
          <p>
            Laser engraving, marking, and etching for bulk corporate gifts,
            awards, drinkware, and fundraiser products across St. Louis, MO /
            St. Louis Metro. Send the product, the artwork, and the quantity,
            then approve a proof before production.
          </p>
        </StampedPageHero>

        <FadeUpSection>
          <section
            id="engraving"
            className="grid grid-cols-1 gap-10 rounded-card border border-border bg-surface p-8 scroll-mt-28 md:p-12 lg:grid-cols-[1fr_0.8fr]"
          >
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                Laser Engraving, Laser Marking, and Etching
              </h2>
              <p className="mt-5 leading-relaxed text-muted">
                Most orders involve putting a name, logo, sponsor mark, or piece
                of artwork on a product, across the full quantity. Common jobs
                include corporate gifts, employee and sponsor recognition, event
                merchandise, and fundraiser products for schools, teams, clubs,
                and nonprofits.
              </p>
              <dl className="mt-8 space-y-5">
                {engravingMethods.map((method) => (
                  <div key={method.title} className="rounded-card border border-border bg-background p-5">
                    <dt className="font-display text-lg font-extrabold text-text">{method.title}</dt>
                    <dd className="mt-2 text-[15px] leading-relaxed text-muted">
                      {method.body}
                      {method.link ? (
                        <>
                          {" "}
                          <TextLink href={method.link.href}>{method.link.label}</TextLink>
                        </>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 font-semibold text-text">
                Have a bulk engraving job?{" "}
                <TextLink href="/contact">Start a quote</TextLink>
              </p>
            </div>
            <BrandHeroPanel
              source="material-craft"
              label="Bulk Laser Engraving"
              caption={siteConfig.serviceArea}
              className="min-h-[320px]"
            />
          </section>
        </FadeUpSection>

        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <FadeUpSection>
            <section id="production" className="h-full rounded-card border border-border bg-background p-8 shadow-card scroll-mt-28">
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
                Bulk Production Runs
              </h2>
              <p className="mt-4 leading-relaxed text-muted">
                Corporate gifts, event merchandise, and fundraiser products work
                best as production runs. Your artwork is set up once and applied
                across the full quantity. You approve the proof before the run
                begins, and the finished pieces are ready to present, sell, or
                distribute. Pick products from the shop or from one of our six
                catalogs.
              </p>
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                <TextLink href="/shop">Shop products</TextLink>
                <TextLink href="/catalogs">Browse the catalogs</TextLink>
              </p>
            </section>
          </FadeUpSection>
          <FadeUpSection delay={0.1}>
            <section id="programs" className="h-full rounded-card border border-border bg-background p-8 shadow-card scroll-mt-28">
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
                Corporate and Fundraiser Programs
              </h2>
              <p className="mt-4 leading-relaxed text-muted">
                Corporate orders cover client gifts, employee recognition, event
                merchandise, and sponsor appreciation. Fundraisers cover schools,
                teams, clubs, nonprofits, and local groups that need products
                ready to sell or distribute. Either way, you choose the products,
                send artwork and details, and approve a proof before production.
              </p>
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                <TextLink href="/fundraisers">Fundraiser products</TextLink>
                <TextLink href="/contact">Start a Quote</TextLink>
              </p>
            </section>
          </FadeUpSection>
        </div>

        <FadeUpSection className="mt-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            How an Order Works
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {orderSteps.map((step, i) => (
              <li key={step.title} className="rounded-card border border-border bg-surface p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </FadeUpSection>

        <FadeUpSection className="mt-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Materials We Engrave
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Acrylic, wood, glass, metal, leather, stone, slate and tile, fabric,
            and rubber.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {materials.map((material) => (
              <li key={material.slug}>
                <Link
                  href={`/materials/${material.slug}`}
                  className="inline-flex rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-primary hover:text-primary"
                >
                  {material.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <TextLink href="/materials">Full materials list</TextLink>
          </p>
        </FadeUpSection>

        <FadeUpSection className="mt-20">
          <section id="printing" className="scroll-mt-28">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {topicHubs.map((hub) => (
                <Link
                  key={hub.slug}
                  href={`/topics/${hub.slug}`}
                  className="rounded-card border border-border bg-surface p-5 transition-colors hover:border-primary"
                >
                  <span className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-primary">
                    {hub.eyebrow}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold">{hub.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{hub.description}</p>
                </Link>
              ))}
            </div>
          </section>
        </FadeUpSection>

        <CtaPanel
          className="mt-24"
          heading="Start Your Engraving Order"
          actions={
            <>
              <GlowButton href="/contact" variant="primary">
                Start a Quote
              </GlowButton>
              <GlowButton href="/shop" variant="outline">
                Browse the Shop
              </GlowButton>
            </>
          }
        >
          <p>
            Use the quote form to send your artwork, product or material,
            quantity, and deadline. We confirm the details, prepare a proof, and
            produce after your approval. Questions are welcome at{" "}
            <TextLink href={`mailto:${contactLinks.email}`}>{contactLinks.email}</TextLink>{" "}
            or <TextLink href={businessFacts.phone.href}>{businessFacts.phone.display}</TextLink>.
          </p>
        </CtaPanel>
      </div>
    </div>
  );
}
