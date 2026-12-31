import Link from "next/link";
import { services } from "@/lib/constants";
import FadeUpSection from "@/components/ui/FadeUpSection";

type ServiceIcon = (typeof services)[number]["icon"];

const iconStyles: Record<ServiceIcon, { tile: string; stroke: string; path: string }> = {
  engraving: {
    tile: "bg-tint",
    stroke: "#2563EB",
    path: "m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10",
  },
  fundraiser: {
    tile: "bg-secondary-pill",
    stroke: "#92400E",
    path: "M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z",
  },
  gift: {
    tile: "bg-success-tint",
    stroke: "#047857",
    path: "M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z",
  },
};

export default function ServicesStrip() {
  return (
    <section className="py-24 md:py-28 bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service, i) => {
            const icon = iconStyles[service.icon];
            return (
              <FadeUpSection key={service.title} delay={i * 0.12}>
                <article className="flex h-full flex-col rounded-card border border-border bg-background p-7 shadow-card">
                  <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${icon.tile}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke={icon.stroke} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
                      <path d={icon.path} />
                    </svg>
                  </div>
                  <h2 className="font-display text-xl font-extrabold text-text">
                    {service.title}
                  </h2>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">
                    {service.description}
                  </p>
                  <ul className="mt-6 space-y-2">
                    {service.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-primary hover:text-primary-hover"
                        >
                          {link.label}
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-4 w-4" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                          </svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              </FadeUpSection>
            );
          })}
        </div>

        <FadeUpSection className="mt-10 rounded-card border border-border bg-background p-8 shadow-card">
          <h2 className="font-display text-2xl font-extrabold">
            What does St. Louis Creations do?
          </h2>
          <p className="mt-4 text-muted leading-relaxed">
            St. Louis Creations is a St. Louis studio offering 3D printing and
            laser engraving for corporate gifts, fundraiser products, and bulk
            production jobs. Printing covers custom parts, prototypes, and
            volume print runs. Send your artwork or part design, the material
            you have in mind, quantity, and deadline. We prepare a proof for
            your approval before making the order, using a range of filaments
            or engraving materials such as wood, leather, glass, metal, slate,
            and acrylic.
          </p>
        </FadeUpSection>
      </div>
    </section>
  );
}
