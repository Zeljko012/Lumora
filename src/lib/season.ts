// Praznični proizvodi: dokle se vide na spiskovima. Datum se menja u data/site.ts (HOLIDAY_LAST_DAY).
import { HOLIDAY_END } from "../data/site";
import { collectionProducts } from "../data/novo";
import type { Product } from "../data/products";

const holiday = new Set(collectionProducts("novogodisnja-ponuda").map((p) => p.slug));

/** Praznični je i set u kom je bar jedan praznični komad. */
export const isHoliday = (p: Product): boolean => holiday.has(p.slug) || !!p.setItems?.some((i) => !!i.slug && holiday.has(i.slug));

/** Posle ovog trenutka kartica nestaje sa spiska (rok akcije ili kraj praznika, šta je ranije). */
export function listedUntil(p: Product): string | undefined {
  return [p.availableUntil, isHoliday(p) ? HOLIDAY_END : undefined]
    .filter((d): d is string => !!d)
    .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
}

/** Da li se u trenutku objavljivanja još vidi (za brojeve i cene u opisima). */
export function isListed(p: Product, now = Date.now()): boolean {
  const until = listedUntil(p);
  return !until || now <= Date.parse(until);
}
