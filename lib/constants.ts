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
  title: "St. Louis Laser Engraving: Corporate Gifts & Bulk Orders",
  description:
    "Laser Engraving in St. Louis for corporate gifts, fundraisers, and bulk orders. St. Louis Creations serves St. Louis, MO / St. Louis Metro. Start a quote.",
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
    title: "Bulk Laser Engraving",
    description:
      "Names, logos, sponsor marks, and artwork engraved across the full order on wood, leather, glass, metal, slate, acrylic, and more. You approve one proof up front, and the order is produced to match it.",
    icon: "engraving",
    href: "/services#engraving",
    links: [{ label: "Laser engraving services", href: "/services#engraving" }],
  },
  {
    title: "Fundraiser Products",
    description:
      "Engraved products for schools, teams, clubs, nonprofits, and local groups. Choose items and quantities, send artwork and sponsor details, and receive finished pieces ready to sell or distribute.",
    icon: "fundraiser",
    href: "/fundraisers",
    links: [{ label: "Fundraiser products", href: "/fundraisers" }],
  },
  {
    title: "Corporate Gifts and Awards",
    description:
      "Branded drinkware, plaques, trophies, and client gifts for events, recognition, and gifting programs. Pick products from the shop or start with one of our six catalogs.",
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
    title: "Wood, Slate & Display Pieces",
    description:
      "Coasters, boards, and home goods, plus display pieces for donor gifts, branded decor, and fundraiser sales.",
    image: "/images/materials/wood.png",
    href: "/shop?category=wood-slate",
    linkLabel: "Shop wood and slate",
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
      "Engraved gifts for clients, employees, and events, produced in bulk with the same design across the order.",
    image: "/images/materials/metal.png",
    href: "/shop?category=corporate",
    linkLabel: "Shop corporate gifts",
  },
  {
    title: "Fundraiser Products",
    description:
      "Water bottles, wood and slate gifts, plaques, and medals for school, team, club, and nonprofit fundraisers.",
    image: "/images/products/polar-camel/ltm7253.png",
    href: "/shop?category=fundraiser",
    linkLabel: "See fundraiser options",
  },
];

/** Homepage stats strip. Values are plain text so server HTML never shows a placeholder count. */
export const valueProps = [
  {
    label: "8 Material Families",
    description:
      "Acrylic, wood, glass, metal, leather, stone, slate and tile, fabric, and rubber",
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
