import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

/** Approved copy lives here byte-for-byte as delivered; replace the files to change the copy. */
export const filamentContentDir = resolve(process.cwd(), "content/filament-guide");

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

function lines(markdown: string) {
  return markdown.replace(/\r\n?/g, "\n").split("\n");
}

/** Text of the first `# ` heading. */
function firstH1(markdown: string) {
  return lines(markdown)
    .find((line) => /^# \S/.test(line))
    ?.slice(2)
    .trim();
}

/** Value of a `Label: value` line, matched case-insensitively. */
function labelled(markdown: string, label: string) {
  const prefix = `${label.toLowerCase()}:`;
  const line = lines(markdown).find((candidate) =>
    candidate.trim().toLowerCase().startsWith(prefix),
  );
  return line?.trim().slice(prefix.length).trim() || undefined;
}

/** Bullet items directly under a `Label:` line, up to the first non-bullet line. */
function labelledList(markdown: string, label: string) {
  const all = lines(markdown);
  const start = all.findIndex(
    (line) => line.trim().toLowerCase() === `${label.toLowerCase()}:`,
  );
  if (start === -1) return [];
  const items: string[] = [];
  for (const line of all.slice(start + 1)) {
    const trimmed = line.trim();
    if (!trimmed && items.length === 0) continue;
    const bullet = /^[-*]\s+(.+)$/.exec(trimmed);
    if (!bullet) break;
    items.push(bullet[1].trim());
  }
  return items;
}

export const heroCopySchema = z.object({
  h1: z
    .string()
    .min(1)
    .refine((text) => wordCount(text) <= 8, "H1 must be 8 words or fewer"),
  subhead: z
    .string()
    .min(1)
    .refine((text) => wordCount(text) <= 25, "Subhead must be 25 words or fewer"),
  proofChips: z.array(z.string().min(1).max(60)).length(3),
});

export type HeroCopy = z.infer<typeof heroCopySchema>;

/**
 * Parses `copy/hero.md`: the first `# ` heading, a `Subhead:` line, and the
 * bullets under `Proof chips:`. Throws when the copy breaks the hero limits.
 */
export function parseHeroCopy(markdown: string): HeroCopy {
  return heroCopySchema.parse({
    h1: firstH1(markdown),
    subhead: labelled(markdown, "Subhead"),
    proofChips: labelledList(markdown, "Proof chips"),
  });
}

const formFieldSchema = z.object({ label: z.string().min(1), help: z.string().min(1) });

export const landingCopySchema = z.object({
  metaTitle: z.string().min(1).max(70),
  metaDescription: z.string().min(1).max(170),
  h1: z.string().min(1),
  intro: z.string().min(1),
  benefits: z.array(z.string().min(1)).min(1),
  fields: z.object({
    name: formFieldSchema,
    email: formFieldSchema,
    company: formFieldSchema,
    need: formFieldSchema,
  }),
  submitLabel: z.string().min(1),
  privacyLine: z.string().min(1),
  successMessage: z.string().min(1),
});

export type LandingCopy = z.infer<typeof landingCopySchema>;

/** Label/help pairs after the `Form:` line: a label line, then its help line. */
function formFields(markdown: string) {
  const all = lines(markdown);
  const start = all.findIndex((line) => line.trim().toLowerCase() === "form:");
  if (start === -1) return [];
  const blocks: string[][] = [[]];
  for (const line of all.slice(start + 1)) {
    const trimmed = line.trim();
    if (/^[A-Za-z ]+:\s/.test(trimmed)) break;
    if (!trimmed) {
      if (blocks[blocks.length - 1].length) blocks.push([]);
      continue;
    }
    blocks[blocks.length - 1].push(trimmed);
  }
  return blocks
    .filter((block) => block.length === 2)
    .map(([label, help]) => ({ label, help }));
}

/** Paragraph text between the H1 and the next `Label:` line. */
function introAfterH1(markdown: string) {
  const all = lines(markdown);
  const start = all.findIndex((line) => /^# \S/.test(line));
  if (start === -1) return undefined;
  const paragraph: string[] = [];
  for (const line of all.slice(start + 1)) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (paragraph.length) break;
      continue;
    }
    if (/^[A-Za-z ]+:$/.test(trimmed)) break;
    paragraph.push(trimmed);
  }
  return paragraph.join(" ") || undefined;
}

/** Parses `copy/landing.md`. Form fields are matched to name, email, company, need in order. */
export function parseLandingCopy(markdown: string): LandingCopy {
  const [name, email, company, need] = formFields(markdown);
  return landingCopySchema.parse({
    metaTitle: labelled(markdown, "Meta title"),
    metaDescription: labelled(markdown, "Meta description"),
    h1: firstH1(markdown),
    intro: introAfterH1(markdown),
    benefits: labelledList(markdown, "Benefits"),
    fields: { name, email, company, need },
    submitLabel: labelled(markdown, "Submit button"),
    privacyLine: labelled(markdown, "Privacy line"),
    successMessage: labelled(markdown, "Success message"),
  });
}

function readCopy(file: string) {
  return readFileSync(resolve(filamentContentDir, "copy", file), "utf8");
}

/** Reads and validates `content/filament-guide/copy/hero.md` (build time). */
export function loadHeroCopy() {
  return parseHeroCopy(readCopy("hero.md"));
}

/** Reads and validates `content/filament-guide/copy/landing.md` (build time). */
export function loadLandingCopy() {
  return parseLandingCopy(readCopy("landing.md"));
}
