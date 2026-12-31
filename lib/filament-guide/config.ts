import { contactLinks } from "@/lib/constants";

export type FilamentLeadConfig = {
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  signingSecret: string;
  notify: { enabled: boolean; to: string };
};

export type FilamentLeadConfigResult =
  | { ok: true; config: FilamentLeadConfig }
  | { ok: false; missing: string[] };

type Env = Record<string, string | undefined>;

const MIN_SECRET_LENGTH = 32;

function httpsUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Resolves server-only lead settings from env. Returns the names (never the
 * values) of missing or malformed variables so callers can fail safely.
 * Notification is on only when `LEAD_NOTIFY_ENABLED` is exactly "true".
 */
export function readFilamentLeadConfig(env: Env = process.env): FilamentLeadConfigResult {
  const supabaseUrl = httpsUrl(env.SUPABASE_URL);
  const supabaseServiceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const signingSecret = env.FILAMENT_GUIDE_SIGNING_SECRET?.trim();

  const missing = [
    !supabaseUrl && "SUPABASE_URL",
    !supabaseServiceRoleKey && "SUPABASE_SERVICE_ROLE_KEY",
    (!signingSecret || signingSecret.length < MIN_SECRET_LENGTH) &&
      "FILAMENT_GUIDE_SIGNING_SECRET",
  ].filter((name): name is string => Boolean(name));

  if (missing.length || !supabaseUrl || !supabaseServiceRoleKey || !signingSecret) {
    return { ok: false, missing };
  }

  return {
    ok: true,
    config: {
      supabaseUrl,
      supabaseServiceRoleKey,
      signingSecret,
      notify: {
        enabled: env.LEAD_NOTIFY_ENABLED?.trim() === "true",
        to: env.LEAD_NOTIFY_TO?.trim() || contactLinks.email,
      },
    },
  };
}

/** Signing secret alone, for the download route. */
export function readSigningSecret(env: Env = process.env) {
  const secret = env.FILAMENT_GUIDE_SIGNING_SECRET?.trim();
  return secret && secret.length >= MIN_SECRET_LENGTH ? secret : undefined;
}
