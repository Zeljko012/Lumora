// Koje su stavke modlice (spisak pravi scripts/gen-modlice.mjs). Mali fajl, pa ga koristi i korpa u pregledaču.
import slugs from "../data/modlice-slugs.json";

const MODLICE = new Set<string>(slugs);

export const isModlica = (slug: string): boolean => MODLICE.has(slug);
