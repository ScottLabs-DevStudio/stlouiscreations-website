import Link from "next/link";
import { materials } from "@/lib/constants";
import FadeUpSection from "@/components/ui/FadeUpSection";
import MaterialVisual from "./MaterialVisual";

export default function MaterialsShowcase() {
  return (
    <section className="bg-background py-24 md:py-28">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUpSection className="max-w-3xl">
          <h2 className="font-display text-3xl md:text-[2.5rem] md:leading-tight font-extrabold tracking-tight">
            3D Printing and Engraving Materials
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            The material depends on the piece, the budget, and how it will be
            used. For 3D printing, we offer a range of filaments;{" "}
            <Link
              href="/filament-guide"
              className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              the Filament Guide
            </Link>{" "}
            explains common options and their uses. For laser engraving, we work
            with acrylic, wood, glass, metal, leather, stone, slate and tile,
            fabric, and rubber.
          </p>
        </FadeUpSection>

        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {materials.map((material) => (
            <li key={material.slug}>
              <Link
                href={`/materials/${material.slug}`}
                className="group block overflow-hidden rounded-card border border-border bg-background shadow-card transition-colors hover:border-primary"
              >
                <span className="relative block aspect-[4/3] bg-tint">
                  <MaterialVisual material={material.name} />
                </span>
                <span className="block px-4 py-3 font-display text-base font-bold text-text group-hover:text-primary">
                  {material.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href="/materials"
            className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-primary hover:text-primary-hover"
          >
            See all materials
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-4 w-4" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
          <Link
            href="/filament-guide"
            className="font-display text-sm font-bold text-muted underline underline-offset-4 hover:text-primary"
          >
            Free Filament Guide
          </Link>
        </div>
      </div>
    </section>
  );
}
