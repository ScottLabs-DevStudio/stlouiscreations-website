import type { FilamentLeadInput } from "@/lib/filament-guide/lead-schema";
import { DOWNLOAD_PATH } from "@/lib/filament-guide/signed-link-path";

export type LeadFetch = (input: string, init?: RequestInit) => Promise<Response>;

export type SubmitLeadResult =
  | { ok: true; downloadUrl: string }
  | { ok: false; message: string };

const GENERIC_ERROR = "Something went wrong. Please try again or email contact@stlouiscreations.com.";

/**
 * Posts the form to the lead route. Resolves (never rejects) with the signed
 * download path on success, or a user-facing message. Only same-site download
 * paths are accepted from the response.
 */
export async function submitFilamentLead(
  data: FilamentLeadInput,
  fetcher: LeadFetch = (input, init) => fetch(input, init),
): Promise<SubmitLeadResult> {
  try {
    const response = await fetcher("/api/filament-guide/lead", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      downloadUrl?: unknown;
      error?: unknown;
    };
    if (
      response.ok &&
      typeof payload.downloadUrl === "string" &&
      payload.downloadUrl.startsWith(`${DOWNLOAD_PATH}?`)
    ) {
      return { ok: true, downloadUrl: payload.downloadUrl };
    }
    return {
      ok: false,
      message: typeof payload.error === "string" && !response.ok ? payload.error : GENERIC_ERROR,
    };
  } catch {
    return { ok: false, message: GENERIC_ERROR };
  }
}
