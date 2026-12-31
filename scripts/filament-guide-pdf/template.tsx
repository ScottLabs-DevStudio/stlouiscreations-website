import React from "react";
import { resolve } from "node:path";
import { Circle, Document, Font, Image, Link, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import type { FilamentGuide } from "@/lib/filament-guide/guide-content";
import {
  cardProperties,
  PROPERTY_ICONS,
  SECTION_TILES,
  type CardTile,
  type MaterialTile,
} from "@/lib/filament-guide/material-visuals";

/** Option A tokens (tailwind.config.ts). */
const color = {
  text: "#0F172A",
  muted: "#475569",
  border: "#E2E8F0",
  surface: "#F8FAFC",
  tint: "#EFF6FF",
  primary: "#2563EB",
  primaryHover: "#1D4ED8",
  gold: "#F59E0B",
  goldPill: "#FEF3C7",
  goldInk: "#92400E",
};

Font.registerHyphenationCallback((word) => [word]);
// Helvetica has no Hebrew glyphs; one credited photo title is Hebrew.
Font.register({ family: "NotoSansHebrew", src: resolve(process.cwd(), "scripts/filament-guide-pdf/fonts/NotoSansHebrew-Regular.ttf") });
const CREDIT_FONT = ["Helvetica", "NotoSansHebrew"];

const s = StyleSheet.create({
  page: { paddingTop: 54, paddingBottom: 60, paddingHorizontal: 54, fontFamily: "Helvetica", fontSize: 10.5, color: color.text, lineHeight: 1.45 },
  coverPage: { padding: 0, fontFamily: "Helvetica", color: color.text },
  coverBand: { backgroundColor: color.tint, paddingTop: 54, paddingBottom: 40, paddingHorizontal: 60, borderBottomWidth: 4, borderBottomColor: color.gold },
  coverLogoRow: { flexDirection: "row", alignItems: "center" },
  coverLogo: { width: 46, height: 51 },
  coverBrand: { marginLeft: 12, fontFamily: "Helvetica-Bold", fontSize: 16 },
  coverDescriptor: { marginLeft: 12, fontSize: 9.5, color: color.muted },
  coverPill: { marginTop: 36, alignSelf: "flex-start", backgroundColor: color.goldPill, color: color.goldInk, fontFamily: "Helvetica-Bold", fontSize: 9, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 10, letterSpacing: 1 },
  coverTitle: { marginTop: 16, fontFamily: "Helvetica-Bold", fontSize: 36, lineHeight: 1.1, color: color.text },
  coverBody: { paddingHorizontal: 60, paddingTop: 28 },
  coverIntro: { fontSize: 11.5, lineHeight: 1.55, color: color.muted },
  coverList: { marginTop: 18, flexDirection: "row", flexWrap: "wrap" },
  coverListItem: { width: "50%", fontSize: 10.5, marginBottom: 5 },
  coverNumber: { fontFamily: "Helvetica-Bold", color: color.goldInk },
  coverFooter: { position: "absolute", bottom: 40, left: 60, right: 60, fontSize: 9, color: color.muted },
  coverPhoto: { marginTop: 16, height: 170, padding: 8, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 10 },
  coverPhotoImage: { flexGrow: 1, objectFit: "contain" },
  coverPhotoCredit: { marginTop: 4, fontSize: 7.5, color: color.muted, textAlign: "right" },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  sectionNumber: { width: 30, height: 30, borderRadius: 8, backgroundColor: color.primary, color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 13, textAlign: "center", paddingTop: 7 },
  sectionName: { marginLeft: 12, fontFamily: "Helvetica-Bold", fontSize: 24, color: color.text },
  rule: { height: 2, backgroundColor: color.gold, width: 48, marginBottom: 16 },
  tiles: { flexDirection: "row", justifyContent: "space-between", marginBottom: 18 },
  tile: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 10, padding: 10 },
  tilePhoto: { flexGrow: 1, objectFit: "contain" },
  tileLabel: { marginTop: 6, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", fontSize: 8.5, lineHeight: 1.2 },
  tileName: { fontFamily: "Helvetica-Bold", color: color.text },
  tileKind: { color: color.muted, fontSize: 7.5, lineHeight: 1.2 },
  cardName: { fontFamily: "Helvetica-Bold", color: color.text, lineHeight: 1.2 },
  property: { flexDirection: "row", alignItems: "flex-start", marginTop: 6 },
  propertyLabel: { fontFamily: "Helvetica-Bold", fontSize: 7.5, color: color.primaryHover, textTransform: "uppercase", letterSpacing: 0.6 },
  propertyValue: { fontSize: 9, color: color.text, lineHeight: 1.3 },
  field: { marginBottom: 12, padding: 12, backgroundColor: color.surface, borderLeftWidth: 3, borderLeftColor: color.primary, borderRadius: 4 },
  fieldLabel: { fontFamily: "Helvetica-Bold", fontSize: 9, color: color.primaryHover, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 3 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 20, lineHeight: 1.2, marginBottom: 8 },
  note: { fontSize: 9.5, color: color.muted, marginBottom: 12 },
  table: { borderWidth: 1, borderColor: color.border, borderRadius: 6 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: color.border },
  th: { backgroundColor: color.primary, color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 8, padding: 5 },
  td: { fontSize: 7.8, paddingVertical: 4, paddingHorizontal: 5, lineHeight: 1.3 },
  firstCol: { fontFamily: "Helvetica-Bold" },
  cta: { marginTop: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: color.tint, borderRadius: 10, padding: 16 },
  ctaText: { width: "68%", fontSize: 10, lineHeight: 1.45 },
  button: { backgroundColor: color.primary, color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 12, paddingVertical: 10, paddingHorizontal: 22, borderRadius: 8, textDecoration: "none" },
  credit: { marginBottom: 12 },
  creditTitle: { fontFamily: "Helvetica-Bold", fontSize: 10, marginBottom: 2 },
  creditLine: { fontFamily: CREDIT_FONT, fontSize: 7.5, color: color.text, lineHeight: 1.35 },
  footer: { position: "absolute", left: 54, right: 54, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: color.muted, borderTopWidth: 1, borderTopColor: color.border, paddingTop: 6 },
});

export type GuideImage = { data: Buffer; format: "jpg" | "png" };

export type GuideTemplateProps = {
  guide: FilamentGuide;
  quoteUrl: string;
  siteUrl: string;
  brandName: string;
  descriptor: string;
  logo: GuideImage;
  /** Photo data by file name (`pla.jpg`). */
  photos: Record<string, GuideImage>;
  coverPhoto: { file: string; credit: string };
  credits: { file: string; title: string; lines: string[] }[];
  creditsNote: string;
};

// Absolute `bottom` drops the footer in this react-pdf version, so anchor from the top of the page.
const FOOTER_TOP = { portrait: 792 - 48, landscape: 612 - 48 };

function Footer({ brandName, landscape = false }: { brandName: string; landscape?: boolean }) {
  return (
    <View style={[s.footer, { top: landscape ? FOOTER_TOP.landscape : FOOTER_TOP.portrait }]} fixed>
      <Text>{brandName} Filament Guide</Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

function Spool({ card, size }: { card: CardTile; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx="50" cy="50" r="48" fill={card.swatch} stroke={card.ring} strokeWidth={3} />
      <Circle cx="50" cy="50" r="34" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} />
      <Circle cx="50" cy="50" r="22" fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={2} />
      <Circle cx="50" cy="50" r="12" fill="#FFFFFF" stroke={card.ring} strokeWidth={3} />
    </Svg>
  );
}

function PropertyIcon({ d }: { d: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" style={{ marginRight: 6, marginTop: 1 }}>
      <Path d={d} fill="none" stroke={color.primary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function Tile({
  tile,
  guide,
  photos,
  width,
  height,
  wide,
}: {
  tile: MaterialTile;
  guide: FilamentGuide;
  photos: Record<string, GuideImage>;
  width: string;
  height: number;
  wide: boolean;
}) {
  if (tile.kind === "photo") {
    return (
      <View style={[s.tile, { width, height }]}>
        <Image src={photos[tile.file]} style={s.tilePhoto} />
        <View style={s.tileLabel}>
          <Text style={s.tileName}>{tile.name}</Text>
          <Text style={s.tileKind}>Photo</Text>
        </View>
      </View>
    );
  }
  const properties = cardProperties(tile, guide.comparison).map((property) => (
    <View key={property.key} style={s.property}>
      <PropertyIcon d={PROPERTY_ICONS[property.key]} />
      <View style={{ flexShrink: 1 }}>
        <Text style={s.propertyLabel}>{property.label}</Text>
        <Text style={s.propertyValue}>{property.value}</Text>
      </View>
    </View>
  ));
  return wide ? (
    <View style={[s.tile, { width, height, flexDirection: "row", alignItems: "center", paddingHorizontal: 28 }]}>
      <Spool card={tile} size={150} />
      <View style={{ marginLeft: 32, flexShrink: 1 }}>
        <Text style={[s.cardName, { fontSize: 22 }]}>{tile.name}</Text>
        <Text style={[s.tileKind, { marginTop: 2 }]}>Material card</Text>
        {properties}
      </View>
    </View>
  ) : (
    <View style={[s.tile, { width, height }]}>
      <View style={{ alignItems: "center", marginTop: 4 }}>
        <Spool card={tile} size={56} />
      </View>
      <Text style={[s.cardName, { fontSize: 11, marginTop: 6 }]}>{tile.name}</Text>
      {properties}
    </View>
  );
}

/** The whole guide: cover, one page per filament, comparison table with quote CTA, image credits. */
export function FilamentGuideDocument(props: GuideTemplateProps) {
  const { guide, quoteUrl, siteUrl, brandName, descriptor, logo, photos, coverPhoto, credits, creditsNote } = props;
  const columnWidths = guide.comparison.header.map((_, index) =>
    index === 0 ? "11%" : index === guide.comparison.header.length - 1 ? "19%" : `${70 / (guide.comparison.header.length - 2)}%`,
  );

  return (
    <Document
      title={guide.title}
      author={brandName}
      subject="3D printing filament guide for business buyers"
      creator={brandName}
      producer={brandName}
    >
      <Page size="LETTER" style={s.coverPage}>
        <View style={s.coverBand}>
          <View style={s.coverLogoRow}>
            <Image src={logo} style={s.coverLogo} />
            <View>
              <Text style={s.coverBrand}>{brandName}</Text>
              <Text style={s.coverDescriptor}>{descriptor}</Text>
            </View>
          </View>
          <Text style={s.coverPill}>FREE GUIDE</Text>
          <Text style={s.coverTitle}>{guide.title}</Text>
        </View>
        <View style={s.coverBody}>
          {guide.intro.map((paragraph) => (
            <Text key={paragraph} style={s.coverIntro}>
              {paragraph}
            </Text>
          ))}
          <View style={s.coverList}>
            {guide.sections.map((section) => (
              <Text key={section.slug} style={s.coverListItem}>
                <Text style={s.coverNumber}>{section.number}. </Text>
                {section.name}
              </Text>
            ))}
          </View>
          <View style={s.coverPhoto}>
            <Image src={photos[coverPhoto.file]} style={s.coverPhotoImage} />
          </View>
          <Text style={s.coverPhotoCredit}>{coverPhoto.credit}</Text>
        </View>
        <Text style={s.coverFooter}>{siteUrl.replace(/^https:\/\//, "")}</Text>
      </Page>

      {guide.sections.map((section) => {
        const tiles = SECTION_TILES[section.slug];
        if (!tiles) throw new Error(`No visuals mapped for section ${section.slug}`);
        const wide = tiles.length === 1;
        return (
          <Page key={section.slug} size="LETTER" style={s.page}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionNumber}>{section.number}</Text>
              <Text style={s.sectionName}>{section.name}</Text>
            </View>
            <View style={s.rule} />
            <View style={s.tiles}>
              {tiles.map((tile) => (
                <Tile
                  key={tile.key}
                  tile={tile}
                  guide={guide}
                  photos={photos}
                  width={wide ? "100%" : "32%"}
                  height={wide ? 230 : 200}
                  wide={wide}
                />
              ))}
            </View>
            {section.fields.map((field) => (
              <View key={field.label} style={s.field} wrap={false}>
                <Text style={s.fieldLabel}>{field.label}</Text>
                <Text>{field.text}</Text>
              </View>
            ))}
            <Footer brandName={brandName} />
          </Page>
        );
      })}

      <Page size="LETTER" orientation="landscape" style={s.page}>
        <Text style={s.h2}>{guide.comparison.heading}</Text>
        {guide.comparison.notes.map((note) => (
          <Text key={note} style={s.note}>
            {note}
          </Text>
        ))}
        <View style={s.table}>
          <View style={s.tr} fixed>
            {guide.comparison.header.map((cell, index) => (
              <Text key={cell} style={[s.th, { width: columnWidths[index] }]}>
                {cell}
              </Text>
            ))}
          </View>
          {guide.comparison.rows.map((row, rowIndex) => (
            <View key={row[0]} style={[s.tr, rowIndex % 2 ? { backgroundColor: color.surface } : {}]} wrap={false}>
              {row.map((cell, index) => (
                <Text key={index} style={[s.td, { width: columnWidths[index] }, index === 0 ? s.firstCol : {}]}>
                  {cell}
                </Text>
              ))}
            </View>
          ))}
        </View>
        <View style={s.cta} wrap={false}>
          <Text style={s.ctaText}>{guide.closing.join(" ")}</Text>
          <Link src={quoteUrl} style={s.button}>
            {guide.quoteLabel}
          </Link>
        </View>
        <Footer brandName={brandName} landscape />
      </Page>

      <Page size="LETTER" style={s.page}>
        <Text style={s.h2}>Image credits</Text>
        <View style={s.rule} />
        <Text style={s.note}>{creditsNote}</Text>
        {credits.map((credit) => (
          <View key={credit.file} style={s.credit} wrap={false}>
            <Text style={s.creditTitle}>
              {credit.title} ({credit.file})
            </Text>
            {credit.lines.map((line) => (
              <Text key={line} style={s.creditLine}>
                {line}
              </Text>
            ))}
          </View>
        ))}
        <Footer brandName={brandName} />
      </Page>
    </Document>
  );
}
