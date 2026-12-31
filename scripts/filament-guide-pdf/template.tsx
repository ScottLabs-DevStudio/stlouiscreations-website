import React from "react";
import { Document, Font, Image, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CreditBlock, FilamentGuide } from "@/lib/filament-guide/guide-content";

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

const s = StyleSheet.create({
  page: { paddingTop: 54, paddingBottom: 60, paddingHorizontal: 54, fontFamily: "Helvetica", fontSize: 10.5, color: color.text, lineHeight: 1.45 },
  coverPage: { padding: 0, fontFamily: "Helvetica", color: color.text },
  coverBand: { backgroundColor: color.tint, paddingTop: 72, paddingBottom: 56, paddingHorizontal: 60, borderBottomWidth: 4, borderBottomColor: color.gold },
  coverLogoRow: { flexDirection: "row", alignItems: "center" },
  coverLogo: { width: 46, height: 51 },
  coverBrand: { marginLeft: 12, fontFamily: "Helvetica-Bold", fontSize: 16 },
  coverDescriptor: { marginLeft: 12, fontSize: 9.5, color: color.muted },
  coverPill: { marginTop: 56, alignSelf: "flex-start", backgroundColor: color.goldPill, color: color.goldInk, fontFamily: "Helvetica-Bold", fontSize: 9, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 10, letterSpacing: 1 },
  coverTitle: { marginTop: 16, fontFamily: "Helvetica-Bold", fontSize: 36, lineHeight: 1.1, color: color.text },
  coverBody: { paddingHorizontal: 60, paddingTop: 36 },
  coverIntro: { fontSize: 12.5, lineHeight: 1.55, color: color.muted },
  coverList: { marginTop: 24, flexDirection: "row", flexWrap: "wrap" },
  coverListItem: { width: "50%", fontSize: 10.5, marginBottom: 5 },
  coverNumber: { fontFamily: "Helvetica-Bold", color: color.goldInk },
  coverFooter: { position: "absolute", bottom: 40, left: 60, right: 60, fontSize: 9, color: color.muted },
  draft: { marginTop: 18, borderWidth: 1, borderColor: color.goldInk, borderStyle: "dashed", color: color.goldInk, padding: 8, fontSize: 9, fontFamily: "Helvetica-Bold" },
  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  sectionNumber: { width: 30, height: 30, borderRadius: 8, backgroundColor: color.primary, color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 13, textAlign: "center", paddingTop: 7 },
  sectionName: { marginLeft: 12, fontFamily: "Helvetica-Bold", fontSize: 24, color: color.text },
  rule: { height: 2, backgroundColor: color.gold, width: 48, marginBottom: 16 },
  image: { width: "100%", height: 230, objectFit: "cover", borderRadius: 10, marginBottom: 18 },
  imagePlaceholder: { width: "100%", height: 230, borderRadius: 10, marginBottom: 18, backgroundColor: color.goldPill, borderWidth: 1.5, borderStyle: "dashed", borderColor: color.goldInk, justifyContent: "center", alignItems: "center" },
  imagePlaceholderTitle: { fontFamily: "Helvetica-Bold", fontSize: 18, color: color.goldInk },
  imagePlaceholderText: { marginTop: 4, fontSize: 9, color: color.goldInk },
  field: { marginBottom: 12, padding: 12, backgroundColor: color.surface, borderLeftWidth: 3, borderLeftColor: color.primary, borderRadius: 4 },
  fieldLabel: { fontFamily: "Helvetica-Bold", fontSize: 9, color: color.primaryHover, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 3 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 20, lineHeight: 1.2, marginBottom: 8 },
  note: { fontSize: 9.5, color: color.muted, marginBottom: 12 },
  table: { borderWidth: 1, borderColor: color.border, borderRadius: 6 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: color.border },
  th: { backgroundColor: color.primary, color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 8, padding: 5 },
  td: { fontSize: 7.8, padding: 5, lineHeight: 1.3 },
  firstCol: { fontFamily: "Helvetica-Bold" },
  cta: { marginTop: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: color.tint, borderRadius: 10, padding: 16 },
  ctaText: { width: "68%", fontSize: 10, lineHeight: 1.45 },
  button: { backgroundColor: color.primary, color: "#FFFFFF", fontFamily: "Helvetica-Bold", fontSize: 12, paddingVertical: 10, paddingHorizontal: 22, borderRadius: 8, textDecoration: "none" },
  creditsItem: { marginBottom: 6, fontSize: 9.5 },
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
  images: Record<string, GuideImage | undefined>;
  credits: CreditBlock[] | undefined;
  draft: string | undefined;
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

/** The whole guide: cover, one page per filament, comparison table with quote CTA, image credits. */
export function FilamentGuideDocument(props: GuideTemplateProps) {
  const { guide, quoteUrl, siteUrl, brandName, descriptor, logo, images, credits, draft } = props;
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
          {draft ? <Text style={s.draft}>{draft}</Text> : null}
        </View>
        <Text style={s.coverFooter}>{siteUrl.replace(/^https:\/\//, "")}</Text>
      </Page>

      {guide.sections.map((section) => {
        const image = images[section.slug];
        return (
          <Page key={section.slug} size="LETTER" style={s.page}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionNumber}>{section.number}</Text>
              <Text style={s.sectionName}>{section.name}</Text>
            </View>
            <View style={s.rule} />
            {image ? (
              <Image src={image} style={s.image} />
            ) : (
              <View style={s.imagePlaceholder}>
                <Text style={s.imagePlaceholderTitle}>IMAGE PLACEHOLDER</Text>
                <Text style={s.imagePlaceholderText}>
                  {section.name} photo pending (content/filament-guide/images/{section.slug}.jpg)
                </Text>
              </View>
            )}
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
        {credits ? (
          credits.map((block, index) => (
            <Text
              key={index}
              style={
                block.kind === "heading"
                  ? { fontFamily: "Helvetica-Bold", fontSize: 11.5, marginTop: 8, marginBottom: 4 }
                  : s.creditsItem
              }
            >
              {block.kind === "item" ? `\u2022  ${block.text}` : block.text}
            </Text>
          ))
        ) : (
          <View style={s.imagePlaceholder}>
            <Text style={s.imagePlaceholderTitle}>CREDITS PLACEHOLDER</Text>
            <Text style={s.imagePlaceholderText}>
              Image sources pending (content/filament-guide/images/SOURCES.md)
            </Text>
          </View>
        )}
        <Footer brandName={brandName} />
      </Page>
    </Document>
  );
}
