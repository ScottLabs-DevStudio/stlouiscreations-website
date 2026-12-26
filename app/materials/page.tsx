import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FadeUpSection from "@/components/ui/FadeUpSection";
import GlowButton from "@/components/ui/GlowButton";
import TextLink from "@/components/ui/TextLink";
import { StampedPageHero } from "@/components/brand/BrandVisuals";
import { materials, siteConfig } from "@/lib/constants";
import { getMaterialCopy, getMaterialImageSlug } from "@/lib/material-content";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Materials for Corporate Gifts",
  description:
    "Materials for corporate gifts, fundraiser products, and bulk orders in St. Louis: acrylic, wood, glass, metal, leather, stone, fabric, and rubber.",
  path: "/materials",
  keywords: [
    "laser engraving materials",
    "corporate gift materials",
    "engraved wood gifts",
    "engraved leather gifts",
    "engraved glass awards",
  ],
});

export default function MaterialsPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="Materials"
          heading="Materials for Corporate Gifts, Fundraisers, and Bulk Orders"
          source="material-craft"
          visualLabel="Materials We Engrave"
          visualCaption={siteConfig.serviceArea}
        >
          <p>
            The material decides how a bulk order looks and feels once it is
            handed out. St. Louis Creations works with eight material families
            and helps buyers match the material to the use, the quantity, and the
            budget before anything is produced.
          </p>
        </StampedPageHero>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {materials.map((material, index) => {
            const copy = getMaterialCopy(material.slug);
            return (
              <FadeUpSection key={material.slug} delay={index * 0.04}>
                <Link
                  href={`/materials/${material.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-background shadow-card transition-colors hover:border-primary"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-tint">
                    <Image
                      src={`/images/materials/${getMaterialImageSlug(material)}.png`}
                      alt={`${material.name} material sample`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h2 className="font-display text-xl font-extrabold text-text transition-colors group-hover:text-primary">
                      {copy?.label ?? material.name}
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                      {copy?.summary}
                    </p>
                  </div>
                </Link>
              </FadeUpSection>
            );
          })}
        </div>

        <FadeUpSection className="mt-16 rounded-card border border-border bg-tint p-8 md:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">
                Not sure which material fits your order?
              </h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-muted">
                Send the intended use, quantity, artwork, and deadline. We can
                recommend a material that fits durability, appearance, and
                budget.
              </p>
            </div>
            <GlowButton href="/contact" variant="primary">
              Ask About Materials
            </GlowButton>
          </div>
        </FadeUpSection>

        <FadeUpSection className="mt-10 rounded-card border border-border bg-surface p-8 md:p-12">
          <p className="text-lg leading-relaxed text-muted">
            Whichever material you choose, names, logos, and artwork go on the
            same way across the order. See our{" "}
            <TextLink href="/services#engraving">St. Louis laser engraving services</TextLink>{" "}
            for corporate gifts, fundraiser products, and bulk jobs.
          </p>
          <h2 className="mt-10 font-display text-2xl font-extrabold tracking-tight md:text-3xl">
            Materials for corporate gifts, fundraisers, and bulk orders in St. Louis
          </h2>
          <p className="mt-4 leading-relaxed text-muted">
            St. Louis Creations works with acrylic, wood, glass, metal, leather,
            stone, slate, tile, fabric, and rubber for corporate gifts, awards,
            branded products, and fundraiser items. Material recommendations
            depend on appearance, intended use, artwork detail, quantity, and
            budget.
          </p>
        </FadeUpSection>
      </div>
    </div>
  );
}
