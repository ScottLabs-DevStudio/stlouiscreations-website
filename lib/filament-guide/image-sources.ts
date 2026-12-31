import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { marked, type Tokens } from "marked";
import { z } from "zod";
import { filamentContentDir } from "@/lib/filament-guide/copy";

export const imageSourcesPath = resolve(filamentContentDir, "images/SOURCES.md");

const sourceSchema = z.object({
  file: z.string().regex(/^[a-z0-9-]+\.jpg$/),
  sourcePage: z.string().url(),
  licenseUrl: z.string().url(),
  attribution: z.string().min(10),
});

export type ImageSource = z.infer<typeof sourceSchema>;

/**
 * Changes made to a file before it reached this repo, which CC BY-SA requires
 * the credit to indicate. Web/print resizing is covered by the shared note.
 */
export const CREDIT_CHANGE_NOTES: Record<string, string> = {
  "hero-1.jpg": "Changes: converted from a two-frame MPO file to a single-frame JPEG at the same 6000 x 4000 size.",
};

export const AI_RENDER_NOTE =
  "The homepage hero images and the 3D printed parts card image are AI-generated concept renders, not photos of real St. Louis Creations orders or equipment.";

export const CREDITS_NOTE =
  "Photos are shown uncropped and unedited, resized and re-encoded for web and print only. The photographers do not endorse St. Louis Creations.";

const cell = (text: string) => text.replace(/\\\|/g, "|").trim();

/** Reads the SOURCES.md table into one record per file, keeping the attribution text verbatim. */
export function parseImageSources(markdown: string): Map<string, ImageSource> {
  const table = marked
    .lexer(markdown)
    .find(
      (token): token is Tokens.Table =>
        token.type === "table" && (token as Tokens.Table).header.some((h) => h.text === "File"),
    );
  if (!table) throw new Error("SOURCES.md has no file table");
  const column = (name: string) => {
    const index = table.header.findIndex((h) => h.text === name);
    if (index < 0) throw new Error(`SOURCES.md table has no "${name}" column`);
    return index;
  };
  const [file, page, license, attribution] = [
    column("File"),
    column("Source page URL"),
    column("License or terms URL"),
    column("Required attribution text"),
  ];
  return new Map(
    table.rows.map((row) => {
      const source = sourceSchema.parse({
        file: cell(row[file].text),
        sourcePage: cell(row[page].text),
        licenseUrl: cell(row[license].text),
        attribution: cell(row[attribution].text),
      });
      return [source.file, source];
    }),
  );
}

/** The printed credit for one file: attribution, source link, license link, and any change note. */
export function creditLines(source: ImageSource): string[] {
  return [
    source.attribution,
    `Source: ${source.sourcePage}`,
    `License: ${source.licenseUrl}`,
    ...(CREDIT_CHANGE_NOTES[source.file] ? [CREDIT_CHANGE_NOTES[source.file]] : []),
  ];
}

/** Credits for exactly `files`, in order; throws when SOURCES.md lacks one. */
export function creditsFor(files: readonly string[], sources: Map<string, ImageSource>) {
  return files.map((file) => {
    const source = sources.get(file);
    if (!source) throw new Error(`SOURCES.md has no credit for ${file}`);
    return { file, lines: creditLines(source) };
  });
}

export function loadImageSources() {
  if (!existsSync(imageSourcesPath)) throw new Error(`Missing ${imageSourcesPath}`);
  return parseImageSources(readFileSync(imageSourcesPath, "utf8"));
}
