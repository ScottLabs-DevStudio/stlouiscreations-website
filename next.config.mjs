/** @type {import('next').NextConfig} */
const nextConfig = {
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
