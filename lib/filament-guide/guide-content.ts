import { readFileSync } from "node:fs";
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

/** Reads and validates `content/filament-guide/copy/filament-guide.md`. */
export function loadFilamentGuide() {
  return parseFilamentGuide(
    readFileSync(resolve(filamentContentDir, "copy/filament-guide.md"), "utf8"),
  );
}
