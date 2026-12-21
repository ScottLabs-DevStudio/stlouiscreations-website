const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;

type GoogleAnalyticsEnv = {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
  NEXT_PUBLIC_GA_MEASUREMENT_ID?: string;
};

/**
 * Returns the GA4 measurement ID only for production builds, or `null` when
 * GA4 must not load. Vercel Preview and Development builds also run with
 * `NODE_ENV=production`, so a set `VERCEL_ENV` other than `"production"`
 * disables GA4 too. The ID is inlined into a script, so anything that is not
 * a well-formed `G-` ID is rejected.
 */
export function getGaMeasurementId(env: GoogleAnalyticsEnv): string | null {
  if (env.NODE_ENV !== "production") return null;
  if (env.VERCEL_ENV !== undefined && env.VERCEL_ENV !== "production") return null;

  const id = env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!id || !GA_MEASUREMENT_ID_PATTERN.test(id)) return null;

  return id;
}
