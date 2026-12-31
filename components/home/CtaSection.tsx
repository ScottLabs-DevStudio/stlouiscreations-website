import CtaPanel from "@/components/ui/CtaPanel";
import GlowButton from "@/components/ui/GlowButton";
import { businessFacts, contactLinks } from "@/lib/constants";

export default function CtaSection() {
  return (
    <section className="py-20 md:py-24 bg-background">
      <div className="max-w-5xl mx-auto px-6">
        <CtaPanel
          heading="Ready to Start Your Order?"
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
            Tell us about your 3D printing project, corporate gifts, fundraiser
            products, or bulk engraving order. Send your part design or artwork,
            quantities, and deadline through the quote form, and review a proof
            before production begins. You can also call{" "}
            <a href={businessFacts.phone.href} className="font-semibold text-primary hover:text-primary-hover">
              {businessFacts.phone.display}
            </a>{" "}
            or email{" "}
            <a href={`mailto:${contactLinks.email}`} className="font-semibold text-primary hover:text-primary-hover">
              {contactLinks.email}
            </a>
            .
          </p>
        </CtaPanel>
      </div>
    </section>
  );
}
