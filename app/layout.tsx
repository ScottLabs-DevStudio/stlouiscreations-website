import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactLauncher from "@/components/layout/ContactLauncher";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import { CartProvider } from "@/lib/cart-context";
import JsonLd from "@/components/seo/JsonLd";
import { canonicalHost, getSiteJsonLd } from "@/lib/seo";
import { homeMetadata, siteConfig } from "@/lib/constants";

const { title: homeTitle, description: homeDescription } = homeMetadata;

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: homeTitle,
    template: "%s | St. Louis Creations",
  },
  description: homeDescription,
  metadataBase: new URL(canonicalHost),
  alternates: {
    canonical: canonicalHost,
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: homeTitle,
    description: homeDescription,
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.descriptor}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${jakarta.variable} ${inter.variable} font-body antialiased bg-background text-text`}
      >
        <CartProvider>
          <JsonLd data={getSiteJsonLd()} />
          <Navbar />
          <main>{children}</main>
          <Footer />
          <ContactLauncher />
        </CartProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
