import Image from "next/image";
import Link from "next/link";
import { productCategories } from "@/lib/constants";
import FadeUpSection from "@/components/ui/FadeUpSection";
import AnimatedHeading from "@/components/ui/AnimatedHeading";

export default function ProductsSection() {
  return (
    <section className="py-24 md:py-28 bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUpSection className="text-center mb-14">
          <AnimatedHeading
            text="3D Printed Parts, Corporate Gifts, and Fundraiser Products"
            as="h2"
            className="font-display text-3xl md:text-[2.5rem] md:leading-tight font-extrabold tracking-tight"
          />
        </FadeUpSection>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {productCategories.map((cat, i) => (
            <FadeUpSection key={cat.title} delay={i * 0.08}>
              <Link
                href={cat.href}
                className="group flex h-full flex-col overflow-hidden rounded-card border border-border bg-background shadow-card transition-colors hover:border-primary"
              >
                <span className="relative block aspect-[16/10] bg-tint">
                  <Image
                    src={cat.image}
                    alt={`${cat.title} from St. Louis Creations`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-extrabold text-text group-hover:text-primary transition-colors">
                    {cat.title}
                  </h3>
                  <span className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
                    {cat.description}
                  </span>
                  <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-bold text-primary">
                    {cat.linkLabel}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-4 w-4" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </span>
              </Link>
            </FadeUpSection>
          ))}
        </div>

        <FadeUpSection className="mt-10 rounded-card border border-border bg-background p-8 shadow-card">
          <h2 className="font-display text-2xl font-extrabold">
            3D Printing, Bulk Corporate Gifts, and Fundraisers in the St. Louis Metro
          </h2>
          <p className="mt-4 text-muted leading-relaxed">
            Businesses and groups in the St. Louis Metro can order custom parts,
            prototypes, and volume print runs from St. Louis Creations, along
            with laser engraved wood, leather, glass, metal, and slate pieces.
            These include corporate gifts, awards, drinkware, and fundraiser
            products. Every order gets a proof before production. If you&apos;re
            unsure about a material, ask when you send your quote request.
          </p>
        </FadeUpSection>
      </div>
    </section>
  );
}
