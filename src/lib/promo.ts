// Akcija "2+1 na modlice": u korpi se broje sve modlice do 900 RSD (i više komada iste), osim slavskih setova. Na svake 3 takve,
// najjeftinija je besplatna. Traje do 20.12.2026 u 23:59. Popust se računa u pregledaču i opet na serveru (api/order.ts).
import { isModlica } from "./modliceSlugs";
import excluded from "../data/promo-iskljuceni.json";

const EXCLUDED = new Set<string>(excluded);

export const PROMO = {
  label: "2+1 na modlice",
  maxPrice: 900,
  /** kraj: 20.12.2026 u 23:59:59 (beogradsko vreme) */
  endsAt: Date.parse("2026-12-20T23:59:59+01:00"),
  untilText: "do 20.12.",
} as const;

/** Prošla u trenutku objavljivanja: natpisi "2+1" se tada ne ugrađuju u stranice. */
export const PROMO_OVER = Date.now() > PROMO.endsAt;

export function inPromoWindow(now = Date.now()): boolean {
  return now <= PROMO.endsAt;
}

/** Da li akcija važi sada (u pregledaču je prekidač html[data-promo], v. SaleKit). */
export function promoOn(now = Date.now()): boolean {
  if (typeof document !== "undefined") {
    const flag = document.documentElement.dataset.promo;
    if (flag) return flag === "on";
  }
  return inPromoWindow(now);
}

/** Da li ova stavka ulazi u akciju (cena je cena koju kupac plaća po komadu). */
export function promoEligible(slug: string, unitPrice: number): boolean {
  return isModlica(slug) && !EXCLUDED.has(slug) && unitPrice <= PROMO.maxPrice;
}

export interface PromoLine {
  slug: string;
  price: number;
  qty: number;
}

/** Popust u dinarima: od najskupljih ka najjeftinijim po tri komada, treći (najjeftiniji u trojci) je besplatan. */
export function promoDiscount(lines: PromoLine[]): number {
  if (!promoOn()) return 0;
  const units: number[] = [];
  for (const l of lines) if (promoEligible(l.slug, l.price)) for (let i = 0; i < l.qty; i++) units.push(l.price);
  units.sort((a, b) => b - a);
  let d = 0;
  for (let i = 2; i < units.length; i += 3) d += units[i];
  return d;
}
