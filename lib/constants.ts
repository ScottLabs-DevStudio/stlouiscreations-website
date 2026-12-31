import heroArt from "@/lib/hero/hero-art.json";

export const siteConfig = {
  name: "St. Louis Creations",
  descriptor: "Corporate Gifts and Fundraisers",
  description:
    "St. Louis Creations produces corporate gifts, fundraiser products, and bulk laser engraving orders for businesses, schools, teams, and nonprofits in St. Louis, MO / St. Louis Metro.",
  url: "https://www.stlouiscreations.com",
  tagline: "Local Craft. Real Materials. Studio Precision.",
  serviceArea: "St. Louis, MO / St. Louis Metro",
};

/** Homepage title (rendered outside the layout template) and meta description. */
export const homeMetadata = {
  title: "St. Louis 3D Printing & Laser Engraving | Bulk Orders",
  description:
    "St. Louis Creations offers 3D printing for custom parts and prototypes, plus laser engraved corporate gifts and fundraiser orders in the St. Louis Metro.",
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Materials", href: "/materials" },
  { label: "Catalogs", href: "/catalogs" },
  { label: "Fundraisers", href: "/fundraisers" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const services = [
  {
    title: "Custom 3D Printing and Laser Engraving",
    description:
      "We 3D print custom parts, prototypes, and volume print runs. For laser engraving, we put names, logos, and sponsor marks on wood, leather, glass, metal, slate, and acrylic. You approve one proof before the full order.",
    icon: "engraving",
    href: "/services",
    links: [{ label: "See 3D printing and engraving services", href: "/services" }],
  },
  {
    title: "Fundraiser Products",
    description:
      "Fundraiser products for schools, teams, clubs, nonprofits, and local groups, available as 3D print runs or engraved items. Send your quantities, artwork, and sponsor details, and receive finished pieces ready to sell or distribute.",
    icon: "fundraiser",
    href: "/fundraisers",
    links: [{ label: "Fundraiser products", href: "/fundraisers" }],
  },
  {
    title: "Corporate Gifts and Awards",
    description:
      "Branded drinkware, plaques, trophies, and 3D printed client gifts for events, recognition, and gifting programs. Pick products from the shop or start with one of our six catalogs.",
    icon: "gift",
    href: "/shop?category=corporate",
    links: [
      { label: "Shop corporate gifts", href: "/shop?category=corporate" },
      { label: "Browse the catalogs", href: "/catalogs" },
    ],
  },
];

/** The eight material families. Page copy lives in `lib/material-content.ts`. */
export const materials = [
  { slug: "acrylic", name: "Acrylic" },
  { slug: "wood", name: "Wood" },
  { slug: "glass", name: "Glass" },
  { slug: "metal", name: "Metal" },
  { slug: "leather", name: "Leather" },
  { slug: "stone-slate-tile", name: "Stone" },
  { slug: "fabric", name: "Fabric" },
  { slug: "rubber", name: "Rubber" },
];

export const productCategories = [
  {
    title: "Branded Drinkware",
    description:
      "Tumblers, mugs, and bottles engraved with a logo or sponsor mark for client gifts, company events, and giveaways.",
    image: "/images/products/polar-camel/ltm7201.png",
    href: "/shop?category=drinkware",
    linkLabel: "Shop drinkware",
  },
  {
    title: "3D Printed Parts & Prototypes",
    description:
      "Custom parts for your business or organization, prototypes to review a design, and volume print runs for gifts, events, and fundraisers.",
    image: heroArt.partsCard.src,
    href: "/contact",
    linkLabel: "Request a 3D printing quote",
  },
  {
    title: "Awards & Recognition",
    description:
      "Plaques and trophies for tournaments, banquets, employee recognition, and sponsor appreciation.",
    image: "/images/products/airflyte/p5473.png",
    href: "/shop?category=awards",
    linkLabel: "Shop awards",
  },
  {
    title: "Corporate Gifts",
    description:
      "Engraved gifts for clients, employees, and events, produced in bulk with the same design across the order. Ask us about 3D printed gifts too.",
    image: "/images/materials/metal.png",
    href: "/shop?category=corporate",
    linkLabel: "Shop corporate gifts",
  },
  {
    title: "Fundraiser Products",
    description:
      "Water bottles, wood and slate gifts, plaques, and medals for school, team, club, and nonprofit fundraisers. Ask about 3D printed fundraiser items as well.",
    image: "/images/products/polar-camel/ltm7253.png",
    href: "/shop?category=fundraiser",
    linkLabel: "See fundraiser options",
  },
];

/** Homepage stats strip. Values are plain text so server HTML never shows a placeholder count. */
export const valueProps = [
  {
    label: "3D Printing and Engraving",
    description: "Custom parts, prototypes, volume print runs, and engraved bulk orders",
  },
  {
    label: "Corporate and Fundraiser Orders",
    description: "For businesses, schools, teams, clubs, and nonprofits",
  },
  {
    label: "Proof Before Production",
    description: "You approve the proof before the order is made",
  },
  {
    label: "St. Louis, MO",
    description: "Serving the St. Louis Metro",
  },
];

/** Footer "Our Brand Online" links. Marketplace store links stay out by policy. */
export const brandOnlineLinks = [
  { label: "JDS Direct, LLC", href: "https://stllasercreations.com" },
];

export const socialLinks = {
  facebook: "https://www.facebook.com/stllasercreations",
  messenger: "https://m.me/stllasercreations",
  instagram: "https://www.instagram.com/stllasercreations",
};

export const contactLinks = {
  email: "contact@stlouiscreations.com",
  quote: "/contact",
  orderSupport:
    "mailto:contact@stlouiscreations.com?subject=Order%20Status%20Request",
};

export const businessFacts = {
  location: {
    label: "St. Louis, MO",
    /** Public studio location wording. Never publish a street address. */
    studio: "Eureka, MO, in the St. Louis Metro",
    locality: "St. Louis",
    region: "MO",
    country: "US",
  },
  phone: {
    display: "(314) 350-0006",
    href: "tel:+13143500006",
    schema: "+1-314-350-0006",
  },
  hours: {
    weekdayLabel: "Monday - Friday: 8am - 5pm CT",
    weekendLabel: "Saturday - Sunday: Closed",
    weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "08:00",
    closes: "17:00",
  },
  responseTime:
    "We respond to quote inquiries within 24 hours during business days.",
} as const;
