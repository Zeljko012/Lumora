/**
 * Centralno mesto za sve podatke o brendu i prodavnici.
 * Izmeni ovde -> menja se svuda na sajtu.
 */

const rawUrl =
  (typeof process !== "undefined" && process.env?.PUBLIC_SITE_URL) ||
  "https://www.homedecorlumora.com";

/** Boja izabrana na početku kad to nije prva u spisku (treba da se poklapa sa glavnom slikom). */
const DEFAULT_COLOR: Record<string, string> = { "maska-figura": "black" };
export const defaultColorOf = (p: { slug: string; colors: string[] }): string => DEFAULT_COLOR[p.slug] ?? p.colors[0] ?? "white";

export const SITE = {
  name: "Lumora",
  legalName: "Lumora",
  /** Puni URL bez kose crte na kraju */
  url: rawUrl.replace(/\/$/, ""),
  /** Kratak opis za SEO (meta description na naslovnoj) */
  description:
    "Lumora — 3D štampane dekoracije za dom izrađene u Srbiji. Vaze za suvo cveće, figure, svećnjaci i detalji za dom u 7 boja. Dostava 3–5 radnih dana, plaćanje pouzećem.",
  tagline: "Skulpturalne 3D dekoracije, izrađene u Srbiji",

  email: "homedecorlumora@gmail.com",
  phone: "+381 69 400 70 70",
  phoneHref: "tel:+381694007070",
  viberHref: "viber://chat?number=%2B381694007070",
  /** Bez grada/sedišta namerno — samo zemlja proizvodnje i dostave. */
  address: {
    country: "Srbija",
    countryCode: "RS",
  },

  social: {
    instagram: "https://www.instagram.com/home_decor_lumora/",
    instagramHandle: "@home_decor_lumora",
  },

  /** Prag za besplatnu dostavu u dinarima */
  freeShippingThreshold: 6000,
  /** Prag besplatne dostave samo za modlice (zbir modlica u korpi); za ostalo važi freeShippingThreshold */
  freeShippingThresholdModlice: 3000,
  /**
   * Cena dostave ispod praga namerno nije definisana — dok se ne potpiše
   * ugovor sa kurirskom službom, naplaćuje se po njihovoj ceni ("Po ceni
   * kurirske službe" na sajtu).
   */
  deliveryTime: "3–5 radnih dana",
  /** pred praznike i u vreme pojačane potražnje */
  deliveryTimeBusy: "5–7 radnih dana",
  paymentNote: "Plaćanje pouzećem — gotovinom kuriru pri preuzimanju.",

  /** Meta Pixel (Events Manager). Učitava se samo uz saglasnost posetioca. */
  metaPixelId: "1593355432274921",

  currency: "RSD",
  locale: "sr-RS",

  /** Godina osnivanja — za \"© 20xx\" i About stranu */
  foundedYear: 2023,
} as const;

/** Boje u kojima se štampaju proizvodi (vrednost = ključ, label = prikaz, hex = swatch) */
export const PRODUCT_COLORS = [
  { key: "white", label: "Bela", hex: "#EFECE6" },
  { key: "beige", label: "Bež", hex: "#D9C7AC" },
  { key: "gray", label: "Siva", hex: "#8C8B87" },
  { key: "black", label: "Crna", hex: "#26241F" },
  { key: "pink", label: "Roze", hex: "#E7B7C0" },
  { key: "green", label: "Maslinasto zelena", hex: "#6B7256" },
  { key: "red", label: "Crvena", hex: "#B23B2E" },
] as const;

export type ColorKey = (typeof PRODUCT_COLORS)[number]["key"];

export function colorLabel(key: string): string {
  return PRODUCT_COLORS.find((c) => c.key === key)?.label ?? key;
}

/**
 * PRAZNIČNI PROIZVODI — jedno podešavanje: poslednji dan kad se vide u kategorijama, na početnoj,
 * u predlozima i u meniju. Posle tog dana se sami sklone (bez novog objavljivanja), a njihove stranice ostaju.
 */
export const HOLIDAY_LAST_DAY = "2027-01-07";
export const HOLIDAY_END = `${HOLIDAY_LAST_DAY}T23:59:59+01:00`;

export const NAV = [
  { label: "Slava", href: "/slavski-pecati/" },
  { label: "Vaze", href: "/kategorija/vaze" },
  { label: "Figure", href: "/kategorija/figure" },
  { label: "Svećnjaci", href: "/kategorija/svecnjaci" },
  { label: "Pokloni", href: "/pokloni" },
  { label: "Modlice", href: "/modlice" },
  { label: "Setovi", href: "/setovi" },
] as const;

/** Niže u meniju na telefonu (i u podnožju). `until` = posle tog trenutka se sakrije. */
export const NAV_MORE: readonly { label: string; href: string; until?: string }[] = [
  { label: "Dom", href: "/kategorija/dom" },
  { label: "Novo", href: "/novo" },
  { label: "Novogodišnja ponuda", href: "/novogodisnja-ponuda", until: HOLIDAY_END },
  { label: "O nama", href: "/o-nama" },
  { label: "Kontakt", href: "/kontakt" },
];

/** Meni odeljka Modlice (/modlice/). Sidra vode na filtere na istoj stranici. */
export const MODLICE_NAV = [
  { label: "Sve modlice", href: "/modlice/#svi" },
  { label: "Crtani i igre", href: "/modlice/#crtani" },
  { label: "Božić", href: "/modlice/#bozic" },
  { label: "Cveće", href: "/modlice/#cvece" },
  { label: "Slava", href: "/slavski-pecati/" },
  { label: "Uskoro", href: "/modlice/#uskoro" },
] as const;

export type SiteSection = "dekoracija" | "modlice";
