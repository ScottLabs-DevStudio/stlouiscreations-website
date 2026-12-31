import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { marked, type Token, type Tokens } from "marked";
import { z } from "zod";
import { contactLinks, siteConfig } from "@/lib/constants";
import { filamentContentDir } from "@/lib/filament-guide/copy";

/** Quote CTA in the PDF: the live quote route, tagged so guide traffic is attributable. */
export const GUIDE_QUOTE_URL = `${siteConfig.url}${contactLinks.quote}?utm_source=filament-guide`;

const fieldSchema = z.object({ label: z.string().min(1), text: z.string().min(1) });

const guideSchema = z.object({
  title: z.string().min(1),
  intro: z.array(z.string().min(1)).min(1),
  sections: z
    .array(
      z.object({
        number: z.number().int().positive(),
        name: z.string().min(1),
        slug: z.string().regex(/^[a-z0-9-]+$/),
        fields: z.array(fieldSchema).min(1),
      }),
    )
    .min(1),
  comparison: z.object({
    heading: z.string().min(1),
    notes: z.array(z.string()),
    header: z.array(z.string().min(1)).min(2),
    rows: z.array(z.array(z.string())).min(1),
  }),
  closing: z.array(z.string().min(1)),
  quoteLabel: z.string().min(1),
});

export type FilamentGuide = z.infer<typeof guideSchema>;
export type FilamentSection = FilamentGuide["sections"][number];

/** `PETG-CF and PA-CF (carbon fiber)` -> `petg-cf-and-pa-cf-carbon-fiber`. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/\+/g, "-plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function inlineText(raw: string) {
  return raw
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/(^|\W)[*_](.+?)[*_](?=\W|$)/g, "$1$2")
    .replace(/\[(.+?)\]\((.+?)\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function linkOnly(token: Tokens.Paragraph) {
  const [only, ...rest] = token.tokens ?? [];
  return only?.type === "link" && rest.every((t) => t.type === "space" || !t.raw.trim())
    ? (only as Tokens.Link)
    : undefined;
}

/**
 * Parses the guide copy: one `# ` title, intro paragraphs, `## N. Name`
 * filament sections whose paragraphs start with a bold `Label:`, and one `##`
 * section containing a table (the comparison). A paragraph that is only a link
 * becomes the quote button label; its URL is replaced with `GUIDE_QUOTE_URL`.
 */
export function parseFilamentGuide(markdown: string): FilamentGuide {
  const tokens = marked.lexer(markdown);
  let title: string | undefined;
  const intro: string[] = [];
  const sections: Array<z.input<typeof guideSchema>["sections"][number]> = [];
  let comparison: { heading: string; notes: string[]; header: string[]; rows: string[][] } | undefined;
  const closing: string[] = [];
  let quoteLabel: string | undefined;
  let mode: "intro" | "section" | "comparison" = "intro";

  for (const token of tokens as Token[]) {
    if (token.type === "heading") {
      const heading = token as Tokens.Heading;
      if (heading.depth === 1) {
        title = inlineText(heading.text);
        continue;
      }
      if (heading.depth === 2) {
        const numbered = /^(\d+)\.\s+(.+)$/.exec(heading.text.trim());
        if (numbered) {
          const name = inlineText(numbered[2]);
          sections.push({ number: Number(numbered[1]), name, slug: slugify(name), fields: [] });
          mode = "section";
        } else {
          comparison = { heading: inlineText(heading.text), notes: [], header: [], rows: [] };
          mode = "comparison";
        }
        continue;
      }
    }

    if (token.type === "table" && mode === "comparison" && comparison) {
      const table = token as Tokens.Table;
      comparison.header = table.header.map((cell) => inlineText(cell.text));
      comparison.rows = table.rows.map((row) => row.map((cell) => inlineText(cell.text)));
      continue;
    }

    if (token.type !== "paragraph") continue;
    const paragraph = token as Tokens.Paragraph;
    const link = linkOnly(paragraph);
    if (link) {
      quoteLabel = inlineText(link.text);
      continue;
    }

    if (mode === "intro") {
      intro.push(inlineText(paragraph.text));
    } else if (mode === "section") {
      const labelled = /^\*\*(.+?):?\*\*:?\s*([\s\S]*)$/.exec(paragraph.text.trim());
      if (labelled) {
        sections.at(-1)!.fields.push({
          label: inlineText(labelled[1]).replace(/:$/, ""),
          text: inlineText(labelled[2]),
        });
      }
    } else if (comparison) {
      (comparison.rows.length ? closing : comparison.notes).push(inlineText(paragraph.text));
    }
  }

  return guideSchema.parse({ title, intro, sections, comparison, closing, quoteLabel });
}

export const guideImageDir = resolve(filamentContentDir, "images");
export const guideSourcesPath = resolve(guideImageDir, "SOURCES.md");
const IMAGE_FILE = /\.(png|jpe?g|webp|avif)$/i;

/** Image files in `content/filament-guide/images/`, sorted by name. */
export function listGuideImages(dir = guideImageDir) {
  return existsSync(dir) ? readdirSync(dir).filter((file) => IMAGE_FILE.test(file)).sort() : [];
}

/**
 * The image for a section: a file whose base name equals the section slug
 * (`pla.jpg`), else one named for the section number (`01.jpg`, `01-pla.jpg`).
 * Slug prefixes are not matched because `pla` would also claim `pla-plus-...`.
 */
export function imageForSection(section: FilamentSection, files: string[]) {
  const base = (file: string) => file.replace(IMAGE_FILE, "").toLowerCase();
  const number = String(section.number).padStart(2, "0");
  return (
    files.find((file) => base(file) === section.slug) ??
    files.find((file) => base(file).startsWith(`${number}-`) || base(file) === number)
  );
}

/** Image files that SOURCES.md never mentions by file name. */
export function uncreditedImages(files: string[], sourcesMarkdown: string | undefined) {
  if (!sourcesMarkdown) return files;
  return files.filter((file) => !sourcesMarkdown.includes(file));
}

export type CreditBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "item"; text: string };

/**
 * Flattens SOURCES.md into printable blocks without dropping any source:
 * headings, paragraphs, every list item, and every table row as
 * `Column: value; ...` (URLs kept verbatim).
 */
export function parseCredits(markdown: string): CreditBlock[] {
  const blocks: CreditBlock[] = [];
  const keepUrls = (raw: string) =>
    raw.replace(/\[(.+?)\]\((.+?)\)/g, "$1 ($2)").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\s+/g, " ").trim();
  const walk = (tokens: Token[]) => {
    for (const token of tokens) {
      if (token.type === "heading") {
        blocks.push({ kind: "heading", text: keepUrls((token as Tokens.Heading).text) });
      } else if (token.type === "paragraph") {
        blocks.push({ kind: "paragraph", text: keepUrls((token as Tokens.Paragraph).text) });
      } else if (token.type === "list") {
        for (const item of (token as Tokens.List).items) {
          blocks.push({ kind: "item", text: keepUrls(item.text) });
        }
      } else if (token.type === "table") {
        const table = token as Tokens.Table;
        for (const row of table.rows) {
          blocks.push({
            kind: "item",
            text: row
              .map((cell, index) => `${keepUrls(table.header[index]?.text ?? "")}: ${keepUrls(cell.text)}`)
              .join("; "),
          });
        }
      }
    }
  };
  walk(marked.lexer(markdown));
  return blocks;
}

/** Reads and validates `content/filament-guide/copy/filament-guide.md`. */
export function loadFilamentGuide() {
  return parseFilamentGuide(
    readFileSync(resolve(filamentContentDir, "copy/filament-guide.md"), "utf8"),
  );
}
