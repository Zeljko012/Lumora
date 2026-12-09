// MODLICE — sekači za kolače (poseban odeljak sajta, /modlice/). Podaci su u modlice.json.
// Ovde se prevode u iste oblike kao ostali proizvodi, pa korpa, kasa, porudžbine i admin aplikacija rade bez posebnog koda.
import type { Product } from "./products";
import type { ProductCopy } from "./product-copy";
import data from "./modlice.json";

type ModliceEntry = Product & { theme: string; pieces: number; addedAt: string; copy: ProductCopy };
const entries = data.products as unknown as ModliceEntry[];

/** Teme (filter na /modlice/): ključ → naziv. */
export const MODLICE_THEMES = data.themes as Record<string, string>;

/** Modlice u obliku običnih proizvoda. */
export const MODLICE_PRODUCTS: Product[] = entries.map(
  ({ theme: _t, pieces: _p, addedAt: _a, copy: _c, ...p }) => p as Product,
);

export const MODLICE_COPY: Record<string, ProductCopy> = Object.fromEntries(entries.map((e) => [e.slug, e.copy]));

/** slug → tema */
export const MODLICE_THEME_OF: Record<string, string> = Object.fromEntries(entries.map((e) => [e.slug, e.theme]));
