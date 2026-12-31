import { z } from "zod";

export const DEFAULT_LEAD_SOURCE = "filament-guide-page";

const leadFields = {
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().max(254).email("Please enter a valid email"),
  company: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((value) => (value ? value : undefined)),
  need: z.string().trim().min(3, "Tell us what you need").max(2_000),
  source: z
    .string()
    .trim()
    .regex(/^[a-z0-9][a-z0-9_.-]{0,63}$/i)
    .optional(),
};

/** Shape the browser form edits; `website` is the honeypot and may hold anything. */
export const filamentLeadBrowserSchema = z.strictObject({
  ...leadFields,
  website: z.string().optional(),
});

/** Server boundary: unknown keys and a filled honeypot are rejected. */
export const filamentLeadSchema = z.strictObject({
  ...leadFields,
  website: z.literal("").optional(),
});

export type FilamentLeadInput = z.input<typeof filamentLeadBrowserSchema>;
export type FilamentLead = z.output<typeof filamentLeadSchema>;

/** True when the honeypot field carries any non-whitespace text. */
export function isFilledHoneypot(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
  const website = (payload as Record<string, unknown>).website;
  return typeof website === "string" && website.trim().length > 0;
}
