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

/** Concept 1 (Precision Hex Shield) renditions built by scripts/generate-brand-assets.mjs. */
export const hexShieldAssets = {
  webp: [
    { src: "/brand/hex-shield-64.webp", width: 54, height: 64 },
    { src: "/brand/hex-shield-128.webp", width: 108, height: 128 },
    { src: "/brand/hex-shield-192.webp", width: 162, height: 192 },
  ],
  png: { src: "/brand/hex-shield-128.png", width: 108, height: 128 },
} as const;

const lockupVariants = {
  header: {
    mark: "h-11 w-[37px] sm:h-[52px] sm:w-11",
    sizes: "(min-width: 640px) 44px, 37px",
    name: "text-[19px] sm:text-[22px]",
    descriptor: false,
  },
  footer: {
    mark: "h-16 w-[54px]",
    sizes: "54px",
    name: "text-xl",
    descriptor: true,
  },
} as const;

/** Decorative Concept 1 shield: WebP at 1x to 3x with a PNG fallback. */
function HexShieldMark({ className, sizes }: { className: string; sizes: string }) {
  const { webp, png } = hexShieldAssets;
  return (
    <picture className="flex-none">
      <source
        type="image/webp"
        srcSet={webp.map((asset) => `${asset.src} ${asset.width}w`).join(", ")}
        sizes={sizes}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image cannot emit a <picture> PNG fallback */}
      <img
        src={png.src}
        width={png.width}
        height={png.height}
        alt=""
        decoding="async"
        className={cn("block object-contain drop-shadow-[0_2px_3px_rgba(15,23,42,0.18)]", className)}
      />
    </picture>
  );
}

/** Concept 1 shield plus the "St. Louis Creations" wordmark; the footer adds the positioning line. */
export function BrandLockup({ variant }: { variant: keyof typeof lockupVariants }) {
  const style = lockupVariants[variant];
  return (
    <span className="flex items-center gap-2.5 sm:gap-3">
      <HexShieldMark className={style.mark} sizes={style.sizes} />
      <span className="flex flex-col leading-tight">
        <strong
          className={cn(
            "whitespace-nowrap font-display font-extrabold tracking-[-0.03em] text-text",
            style.name
          )}
        >
          {siteConfig.name}
        </strong>
        {style.descriptor ? (
          <small className="mt-0.5 text-xs font-medium text-muted">
            {siteConfig.descriptor}
          </small>
        ) : null}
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
