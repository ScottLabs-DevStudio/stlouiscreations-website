import Image from "next/image";
import type { ReactNode } from "react";
import AnimatedHeading from "@/components/ui/AnimatedHeading";
import FadeUpSection from "@/components/ui/FadeUpSection";
import SectionLabel from "@/components/ui/SectionLabel";
import { siteConfig } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type BrandSourceKind =
  | "local-maker"
  | "material-craft"
  | "studio-precision"
  | "3d-printing-studio"
  | "3d-printing-materials"
  | "3d-printing-finished-parts";

const sourceAssets: Record<BrandSourceKind, { src: string; alt: string }> = {
  "local-maker": {
    src: "/brand/masters/source-family-local-maker.png",
    alt: "St. Louis Creations workbench with engraved gifts and materials",
  },
  "material-craft": {
    src: "/brand/masters/source-family-material-craft.png",
    alt: "Engraved wood, leather, and slate material details",
  },
  "studio-precision": {
    src: "/brand/masters/source-family-studio-precision.png",
    alt: "Engraved products and materials staged for a production order",
  },
  "3d-printing-studio": {
    src: "/brand/masters/source-family-3d-printing-studio.png",
    alt: "3D printing workspace",
  },
  "3d-printing-materials": {
    src: "/brand/masters/source-family-3d-printing-materials.png",
    alt: "3D printing material textures",
  },
  "3d-printing-finished-parts": {
    src: "/brand/masters/source-family-3d-printing-finished-parts.png",
    alt: "Finished 3D printed products",
  },
};

/** Option A arch logo mark: cobalt tile with a white and gold St. Louis arch. */
export function ArchMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("h-10 w-10 flex-none", className)}
    >
      <rect width="40" height="40" rx="11" fill="#2563EB" />
      <path
        d="M10 31V20a10 10 0 0 1 20 0v11"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M15.5 31v-10.5a4.5 4.5 0 0 1 9 0V31"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Arch mark plus the "St. Louis Creations" wordmark and positioning line. */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <ArchMark />
      <span className="flex flex-col leading-tight">
        <strong className="font-display text-lg font-extrabold tracking-tight text-text">
          {siteConfig.name}
        </strong>
        <small className="mt-0.5 text-xs font-medium text-muted">
          {siteConfig.descriptor}
        </small>
      </span>
    </span>
  );
}

interface BrandHeroPanelProps {
  source?: BrandSourceKind;
  label: string;
  caption: string;
  className?: string;
  priority?: boolean;
}

export function BrandHeroPanel({
  source = "studio-precision",
  label,
  caption,
  className,
  priority = false,
}: BrandHeroPanelProps) {
  const sourceAsset = sourceAssets[source];

  return (
    <div
      className={cn(
        "relative min-h-[280px] overflow-hidden rounded-card border border-border bg-tint shadow-card",
        className
      )}
    >
      <Image
        src={sourceAsset.src}
        alt={sourceAsset.alt}
        fill
        sizes="(max-width: 1024px) 100vw, 42vw"
        priority={priority}
        className="object-cover"
      />
      <div className="absolute bottom-4 left-4 right-4 rounded-card border border-border bg-background/95 p-4 shadow-card sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-sm">
        <p className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-primary">
          {label}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{caption}</p>
      </div>
    </div>
  );
}

interface StampedPageHeroProps {
  label: string;
  heading: string;
  children: ReactNode;
  actions?: ReactNode;
  source?: BrandSourceKind;
  visualLabel: string;
  visualCaption: string;
  className?: string;
}

export function StampedPageHero({
  label,
  heading,
  children,
  actions,
  source = "studio-precision",
  visualLabel,
  visualCaption,
  className,
}: StampedPageHeroProps) {
  return (
    <FadeUpSection className={cn("mb-16", className)}>
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_0.72fr] lg:gap-14">
        <div>
          <SectionLabel>{label}</SectionLabel>
          <AnimatedHeading
            text={heading}
            as="h1"
            className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl lg:text-[3.4rem] lg:leading-[1.08]"
          />
          <div className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">
            {children}
          </div>
          {actions ? (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>
          ) : null}
        </div>
        <BrandHeroPanel
          source={source}
          label={visualLabel}
          caption={visualCaption}
          priority
        />
      </div>
    </FadeUpSection>
  );
}
