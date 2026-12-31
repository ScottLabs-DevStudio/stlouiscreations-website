import { createHmac, timingSafeEqual } from "node:crypto";
import { DOWNLOAD_PATH } from "@/lib/filament-guide/signed-link-path";

export const DOWNLOAD_TTL_SECONDS = 15 * 60;

function signature(secret: string, expiresAt: number) {
  return createHmac("sha256", secret)
    .update(`filament-guide-download:v1:${expiresAt}`)
    .digest("base64url");
}

/**
 * Builds a same-origin path to the gated PDF that stops working after
 * `ttlSeconds`. `nowMs` is the caller's clock in epoch milliseconds.
 */
export function createSignedDownloadPath(
  secret: string,
  nowMs: number,
  ttlSeconds = DOWNLOAD_TTL_SECONDS,
) {
  const expiresAt = Math.floor(nowMs / 1000) + ttlSeconds;
  const params = new URLSearchParams({
    exp: String(expiresAt),
    sig: signature(secret, expiresAt),
  });
  return `${DOWNLOAD_PATH}?${params.toString()}`;
}

export type DownloadLinkCheck = "valid" | "expired" | "invalid";

/**
 * Checks `exp` and `sig` from a download URL. Expiry is exclusive: a link is
 * expired once `nowMs` reaches `exp`. Links claiming more than `ttlSeconds` of
 * remaining life are treated as invalid.
 */
export function verifySignedDownload(
  secret: string,
  params: URLSearchParams,
  nowMs: number,
  ttlSeconds = DOWNLOAD_TTL_SECONDS,
): DownloadLinkCheck {
  const exp = params.get("exp");
  const sig = params.get("sig");
  if (!exp || !sig || !/^\d{1,12}$/.test(exp)) return "invalid";

  const expiresAt = Number(exp);
  const expected = Buffer.from(signature(secret, expiresAt));
  const provided = Buffer.from(sig);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return "invalid";
  }

  const nowSeconds = nowMs / 1000;
  if (expiresAt - nowSeconds > ttlSeconds) return "invalid";
  if (nowSeconds >= expiresAt) return "expired";
  return "valid";
}
