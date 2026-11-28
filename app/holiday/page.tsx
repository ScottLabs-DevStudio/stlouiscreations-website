import { Metadata } from "next";
import HolidayProductCard from "@/components/holiday/HolidayProductCard";
import { StampedPageHero } from "@/components/brand/BrandVisuals";
import FadeUpSection from "@/components/ui/FadeUpSection";
import SectionLabel from "@/components/ui/SectionLabel";
import GlowButton from "@/components/ui/GlowButton";
import {
  HOLIDAY_COPY,
  HOLIDAY_CORPORATE_RULES,
  HOLIDAY_CORPORATE_TIERS,
  HOLIDAY_CUTOFFS,
  HOLIDAY_FUNDRAISER_RULES,
  HOLIDAY_FUNDRAISER_TIERS,
} from "@/lib/holiday-config";
import {
  getHolidayCutoffStates,
  HOLIDAY_PAGE_REVALIDATE_SECONDS,
  isCutoffClosed,
} from "@/lib/holiday-cutoffs";
import { HOLIDAY_CATALOG } from "@/lib/holiday-products";
import { createPageMetadata } from "@/lib/seo";
import { formatPrice } from "@/lib/utils";

export const revalidate = HOLIDAY_PAGE_REVALIDATE_SECONDS;

export const metadata: Metadata = createPageMetadata({
  title: "Holiday Gifts 2026",
  description:
    "St. Louis Creations holiday gifts: engraved wood and slate, drinkware, ornaments, fundraisers, and corporate bundles.",
  path: "/holiday",
  keywords: [
    "St. Louis holiday gifts",
    "custom engraved ornaments",
    "fundraiser ornaments St. Louis",
    "corporate holiday gifts",
  ],
});

function formatCutoffLine(key: keyof typeof HOLIDAY_CUTOFFS) {
  const cutoff = HOLIDAY_CUTOFFS[key];
  return `${cutoff.label}: ${cutoff.date} by ${cutoff.time} CT — ${cutoff.pickupOrShipNote}`;
}

export default function HolidayPage() {
  const cutoffStates = getHolidayCutoffStates();
  const shippedClosed = isCutoffClosed("shippedOrders");
  const fundraiserClosed = isCutoffClosed("fundraiserCorporate");

  return (
    <div className="min-h-screen pt-32 pb-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <StampedPageHero
          label="Holiday Push"
          heading="Gifts, Fundraisers & Corporate Bundles"
          source="material-craft"
          visualLabel="Nov 30 – Dec 13"
          visualCaption="Shipped gifts, local pickup, wholesale ornaments, and logo bundles."
        >
          <p>{HOLIDAY_COPY.heroLead}</p>
          <p className="mt-4 text-muted">{HOLIDAY_COPY.heroSub}</p>
        </StampedPageHero>

        <FadeUpSection className="mb-16">
          <SectionLabel>Ordering windows</SectionLabel>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            {cutoffStates.map((cutoff) => (
              <li
                key={cutoff.key}
                className={cutoff.closed ? "text-amber-400/90" : undefined}
              >
                {formatCutoffLine(cutoff.key)}
                {cutoff.closed ? ` (${HOLIDAY_COPY.cutoffClosed})` : null}
              </li>
            ))}
          </ul>
        </FadeUpSection>

        <FadeUpSection className="mb-20">
          <SectionLabel>Featured gifts</SectionLabel>
          <h2 className="font-display text-3xl font-bold mt-4 mb-8">
            Shop the holiday catalog
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {HOLIDAY_CATALOG.map((entry) => (
              <HolidayProductCard
                key={entry.id}
                entry={entry}
                shippedCutoffClosed={shippedClosed}
              />
            ))}
          </div>
        </FadeUpSection>

        <FadeUpSection className="mb-20 border-t border-white/10 pt-16">
          <SectionLabel>Fundraiser program</SectionLabel>
          <h2 className="font-display text-3xl font-bold mt-4">
            {HOLIDAY_FUNDRAISER_RULES.productName}
          </h2>
          <p className="text-muted mt-4 max-w-3xl">{HOLIDAY_COPY.fundraiserIntro}</p>
          <p className="text-sm text-muted mt-2">
            Minimum {HOLIDAY_FUNDRAISER_RULES.minimumQty} units · artwork proof
            required
          </p>
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {HOLIDAY_FUNDRAISER_TIERS.map((tier) => (
              <li
                key={tier.label}
                className="border border-white/5 bg-surface p-4 text-center"
              >
                <p className="font-display font-bold text-primary">
                  {formatPrice(tier.unitPriceCents)}
                </p>
                <p className="text-xs text-muted mt-1">{tier.label}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            {fundraiserClosed ? (
              <p className="text-amber-400 text-sm mb-4">{HOLIDAY_COPY.cutoffClosed}</p>
            ) : null}
            <GlowButton
              href={`/contact?product=${encodeURIComponent(HOLIDAY_FUNDRAISER_RULES.contactProduct)}`}
            >
              Start fundraiser quote
            </GlowButton>
          </div>
        </FadeUpSection>

        <FadeUpSection className="border-t border-white/10 pt-16">
          <SectionLabel>Corporate bundles</SectionLabel>
          <h2 className="font-display text-3xl font-bold mt-4">
            {HOLIDAY_CORPORATE_RULES.productName}
          </h2>
          <p className="text-muted mt-4 max-w-3xl">{HOLIDAY_COPY.corporateIntro}</p>
          <p className="text-sm text-muted mt-2">Logo proof required</p>
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {HOLIDAY_CORPORATE_TIERS.map((tier) => (
              <li
                key={tier.label}
                className="border border-white/5 bg-surface p-4 text-center"
              >
                <p className="font-display font-bold text-primary">
                  {formatPrice(tier.bundlePriceCents)}
                </p>
                <p className="text-xs text-muted mt-1">{tier.label}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            {fundraiserClosed ? (
              <p className="text-amber-400 text-sm mb-4">{HOLIDAY_COPY.cutoffClosed}</p>
            ) : null}
            <GlowButton
              href={`/contact?product=${encodeURIComponent(HOLIDAY_CORPORATE_RULES.contactProduct)}`}
            >
              Request corporate bundle
            </GlowButton>
          </div>
        </FadeUpSection>
      </div>
    </div>
  );
}