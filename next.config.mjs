/**
 * Content-Security-Policy directives enforced on every route. They cannot block
 * GA4, Cloudinary, fonts, or Stripe hosted checkout (a top-level redirect).
 */
export const enforcedCsp = [
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/**
 * Full source allowlist, sent as Report-Only so violations surface without
 * breaking GA4 (googletagmanager.com, google-analytics.com), Cloudinary and
 * Shopify product media, self-hosted next/font files, or Stripe.
 */
export const reportOnlyCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://js.stripe.com",
  "connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://api.stripe.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://cdn.shopify.com https://www.googletagmanager.com https://www.google-analytics.com",
  "media-src 'self' blob: https://res.cloudinary.com",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "frame-src https://js.stripe.com https://checkout.stripe.com",
  "form-action 'self' https://checkout.stripe.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/** Security headers applied to every response. */
export const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Content-Security-Policy", value: enforcedCsp },
  { key: "Content-Security-Policy-Report-Only", value: reportOnlyCsp },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // The gated guide is read with fs at request time, so tracing cannot see it.
    outputFileTracingIncludes: {
      "/api/filament-guide/download": ["./private/filament-guide/*.pdf"],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: "/shop/polar-camel-ltm7201-stainless-20oz-ringneck-tumbler",
        destination:
          "/shop/polar-camel-ltm7201-stainless-steel-20oz-ringneck-tumbler-standard-lid",
        permanent: true,
      },
      {
        source: "/holiday",
        destination: "/shop",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
