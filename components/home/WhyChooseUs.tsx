import { valueProps } from "@/lib/constants";
import FadeUpSection from "@/components/ui/FadeUpSection";

/** Homepage stats strip. Plain text values, so server HTML matches what readers see. */
export default function WhyChooseUs() {
  return (
    <section className="py-16 md:py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <FadeUpSection>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {valueProps.map((prop) => (
              <div
                key={prop.label}
                className="rounded-card border border-border bg-surface p-6"
              >
                <dt className="font-display text-xl font-extrabold text-primary">
                  {prop.label}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">
                  {prop.description}
                </dd>
              </div>
            ))}
          </dl>
        </FadeUpSection>
      </div>
    </section>
  );
}
