import photoManifest from "@/lib/filament-guide/photo-manifest.json";
import type { FilamentGuide } from "@/lib/filament-guide/guide-content";
import {
  cardProperties,
  PROPERTY_ICONS,
  type CardTile,
  type MaterialTile,
} from "@/lib/filament-guide/material-visuals";

type Rendition = { src: string; width: number };
type PhotoEntry = { width: number; height: number; avif: Rendition[]; webp: Rendition[] };

const photos: Record<string, PhotoEntry> = photoManifest;

const srcSet = (renditions: Rendition[]) => renditions.map((r) => `${r.src} ${r.width}w`).join(", ");

/**
 * A licensed photo shown whole: object-contain on the #F8FAFC panel, never
 * cropped or upscaled (renditions stop at the source width).
 */
export function GuidePhoto({ file, alt, sizes, className = "" }: { file: string; alt: string; sizes: string; className?: string }) {
  const photo = photos[file];
  if (!photo) throw new Error(`No web renditions for ${file}; run npm run guide:photos`);
  const fallback = photo.webp[photo.webp.length - 1];
  return (
    <picture className="absolute inset-0 block">
      <source type="image/avif" srcSet={srcSet(photo.avif)} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(photo.webp)} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-encoded AVIF/WebP renditions capped at the source width */}
      <img
        src={fallback.src}
        width={photo.width}
        height={photo.height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-contain ${className}`}
      />
    </picture>
  );
}

function Spool({ card }: { card: CardTile }) {
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill={card.swatch} stroke={card.ring} strokeWidth={3} />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} />
      <circle cx="50" cy="50" r="22" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} />
      <circle cx="50" cy="50" r="12" fill="#FFFFFF" stroke={card.ring} strokeWidth={3} />
    </svg>
  );
}

const panel = "flex h-full flex-col rounded-[14px] border border-border bg-[#F8FAFC] p-4";

/** One tile of the shared photo + material card system, matching the PDF. */
export function MaterialTileView({ tile, comparison }: { tile: MaterialTile; comparison: FilamentGuide["comparison"] }) {
  if (tile.kind === "photo") {
    return (
      <figure className={panel}>
        <div className="relative aspect-square">
          <GuidePhoto
            file={tile.file}
            alt={`${tile.name} filament spool`}
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
          />
        </div>
        <figcaption className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-display text-[15px] font-bold text-text">{tile.name}</span>
          <span className="text-xs text-muted">Photo</span>
        </figcaption>
      </figure>
    );
  }
  return (
    <figure className={panel}>
      <div className="flex aspect-square flex-col justify-center">
        <div className="flex justify-center">
          <Spool card={tile} />
        </div>
        <dl className="mt-4 space-y-2">
          {cardProperties(tile, comparison).map((property) => (
            <div key={property.key} className="flex items-start gap-2">
              <svg
                viewBox="0 0 24 24"
                className="mt-0.5 h-4 w-4 flex-none"
                fill="none"
                stroke="#2563EB"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={PROPERTY_ICONS[property.key]} />
              </svg>
              <div className="min-w-0">
                <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary-hover">{property.label}</dt>
                <dd className="text-[13px] leading-snug text-text">{property.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
      <figcaption className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-display text-[15px] font-bold text-text">{tile.name}</span>
        <span className="text-xs text-muted">Material card</span>
      </figcaption>
    </figure>
  );
}
