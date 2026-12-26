import { materials } from "./constants";

export type Material = (typeof materials)[number];

/** Rich text as plain strings and inline links, so copy stays data and testable. */
export type CopySegment = string | { label: string; href: string };

export interface MaterialCopy {
  /** Name used on the /materials index card. */
  label: string;
  /** /materials index card text. */
  summary: string;
  /** Page-level title; the layout template appends "| St. Louis Creations". */
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heading: string;
  opener: string;
  uses: string[];
  /** "How We Work" paragraphs. Omitted for materials without approved copy. */
  howWeWork?: CopySegment[][];
  cta: {
    heading: string;
    body: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
}

const materialsCta: MaterialCopy["cta"] = {
  heading: "Not sure which material fits your order?",
  body: "Send the intended use, quantity, artwork, and deadline. We can recommend a material that fits durability, appearance, and budget.",
  primary: { label: "Ask About Materials", href: "/contact" },
  secondary: { label: "See All Materials", href: "/materials" },
};

function summaryPage(
  label: string,
  heading: string,
  summary: string,
  uses: string[]
): MaterialCopy {
  return {
    label,
    summary,
    metaTitle: heading,
    metaDescription: summary,
    eyebrow: "Material Guide",
    heading,
    opener: summary,
    uses,
    cta: materialsCta,
  };
}

const materialCopy: Record<string, MaterialCopy> = {
  acrylic: summaryPage(
    "Acrylic",
    "Acrylic Material",
    "Clear or colored acrylic for awards, donor recognition, and branded keepsakes.",
    ["Awards", "Signage", "Displays", "Keychains"]
  ),
  wood: {
    label: "Wood",
    summary:
      "Plaques, coasters, boards, and signs for employee gifts, donor thank-yous, and fundraiser lines.",
    metaTitle: "Wood Corporate Gifts in St. Louis",
    metaDescription:
      "Bulk wood corporate gifts, awards, and fundraiser items in St. Louis, MO. Coasters, boards, signs, and plaques, with proofs approved before production.",
    eyebrow: "Material Guide",
    heading: "Wood Corporate Gifts and Fundraiser Items in St. Louis",
    opener:
      "St. Louis Creations produces wood corporate gifts and fundraiser items in quantity for businesses, schools, teams, and nonprofits in St. Louis, MO / St. Louis Metro. One approved design can run across a team roster, donor list, or employee group, on plaques, coasters, boards, or signs.",
    uses: [
      "Cutting boards and serving boards for client gifts and donor thank-yous",
      "Plaques and signs for employee awards, retirements, and sponsor appreciation",
      "Coasters for fundraiser product lines and corporate gifts",
      "Wood keepsakes for tournaments, leagues, and banquets",
    ],
    howWeWork: [
      [
        "Send the product, the quantity, your deadline, and the personalization details: names, logos, sponsor marks, or artwork. We prepare a proof that shows the layout, spelling, and placement. You approve it, and the order is produced to match.",
      ],
      [
        "For how engraving works on bulk orders, see our ",
        { label: "laser engraving services", href: "/services#engraving" },
        ". Fundraiser organizers can compare product ideas on the ",
        { label: "fundraisers", href: "/fundraisers" },
        " page.",
      ],
      [
        "Local note: If you need engraved wood gifts near you in the St. Louis Metro, for a corporate order or a fundraiser, you can send quantities and artwork through the quote form.",
      ],
    ],
    cta: {
      heading: "Ordering Wood Gifts in Bulk?",
      body: "Ordering wood plaques, coasters, or boards in quantity for a St. Louis Metro company or fundraiser? Send the details and we'll prepare your proof.",
      primary: { label: "Request a Quote", href: "/contact" },
      secondary: { label: "See All Materials", href: "/materials" },
    },
  },
  glass: summaryPage(
    "Glass",
    "Glass Material",
    "Glass pieces for executive gifts, retirements, and donor recognition, often with a sponsor mark or recipient name.",
    ["Wine Glasses", "Awards", "Vases", "Decanters"]
  ),
  metal: summaryPage(
    "Metal",
    "Metal Material",
    "Name plates, tags, and business cards for awards programs, sponsor recognition, and branded items.",
    ["Name Plates", "Dog Tags", "Business Cards", "Tools"]
  ),
  leather: {
    label: "Leather",
    summary:
      "Wallets, journals, belts, and portfolios for executive gifts, retirements, and volunteer appreciation.",
    metaTitle: "Leather Corporate Gifts in St. Louis",
    metaDescription:
      "Bulk leather corporate gifts and fundraiser items in St. Louis, MO: portfolios, journals, wallets, and more, personalized with proofs before production.",
    eyebrow: "Material Guide",
    heading: "Leather Corporate Gifts and Fundraiser Items in St. Louis",
    opener:
      "St. Louis Creations produces leather corporate gifts and fundraiser items in quantity for businesses, schools, and organizations in St. Louis, MO / St. Louis Metro. One approved design can run across a list of employees, donors, or volunteers, with a name or logo on each piece.",
    uses: [
      "Wallets and portfolios for executive, board, and employee gifts",
      "Journals and notebooks for client gifts, retreats, and company events",
      "Patches and tags for teams, clubs, and branded merchandise",
      "Belts and accessories for donor and volunteer thank-yous",
    ],
    howWeWork: [
      [
        "Send the product, the quantity, the deadline, and the personalization details: names, titles, logos, or a message. We prepare a proof showing the spelling and placement, you approve it, and the order is produced to that proof.",
      ],
      [
        "For how engraving works on bulk orders, see our ",
        { label: "laser engraving services", href: "/services#engraving" },
        ". For more gift options, see the Leatherette Gifts catalog on the ",
        { label: "catalogs", href: "/catalogs" },
        " page.",
      ],
      [
        "Local note: If your organization needs personalized leather gifts near you in the St. Louis Metro, for corporate gifting or a fundraiser, you can send quantities and artwork through the quote form.",
      ],
    ],
    cta: {
      heading: "Ordering Leather Gifts in Bulk?",
      body: "Ordering leather gifts in quantity for a corporate program, banquet, or fundraiser in the St. Louis Metro? Send the details and we'll prepare your proof.",
      primary: { label: "Request a Quote", href: "/contact" },
      secondary: { label: "See All Materials", href: "/materials" },
    },
  },
  "stone-slate-tile": summaryPage(
    "Stone / Slate / Tile",
    "Stone / Slate / Tile",
    "Slate coasters, boards, and tile pieces for donor gifts and fundraiser home goods.",
    ["Memorials", "Tiles", "Coasters", "Garden Markers"]
  ),
  fabric: summaryPage(
    "Fabric",
    "Fabric Material",
    "Patches, labels, and apparel for giveaways and event merchandise.",
    ["Patches", "Labels", "Custom Apparel"]
  ),
  rubber: summaryPage(
    "Rubber",
    "Rubber Material",
    "Stamps and branded utility items for practical giveaways.",
    ["Stamps", "Mats"]
  ),
};

export function getMaterialSlug(material: Material) {
  return material.slug;
}

export function getMaterialImageSlug(material: Material) {
  return material.slug === "stone-slate-tile" ? "stone" : material.slug;
}

export function getMaterialBySlug(slug: string) {
  return materials.find((material) => material.slug === slug);
}

export function getMaterialCopy(slug: string): MaterialCopy | undefined {
  return materialCopy[slug];
}
