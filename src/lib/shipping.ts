// Besplatna dostava: jedno mesto za pravilo (korpa, kasa, panel korpe i server).
// Dostava je besplatna ako važi bilo šta od ovoga:
//  - ukupan iznos korpe ≥ 6.000 RSD (u akciji niži prag, v. sale.ts), ili
//  - zbir samo modlica u korpi ≥ 3.000 RSD (SITE.freeShippingThresholdModlice).
// Iznosi su posle popusta 2+1 (promo.ts), tj. ono što kupac stvarno plaća.
import { SITE } from "../data/site";
import { freeThreshold } from "./sale";
import { isModlica } from "./modliceSlugs";
import { promoDiscount } from "./promo";

export { isModlica };

export interface ShipLine {
  slug: string;
  price: number;
  qty: number;
}

export interface ShipStatus {
  free: boolean;
  /** koliko fali do besplatne dostave po pravilu koje je bliže ispunjenju (0 = besplatna) */
  left: number;
  /** koje pravilo se prikazuje: "all" = ceo iznos korpe, "modlice" = zbir modlica */
  rule: "all" | "modlice";
  /** popunjenost trake napretka (0–1) za prikazano pravilo */
  pct: number;
}

export function shippingFor(lines: ShipLine[]): ShipStatus {
  let total = 0;
  let mod = 0;
  let hasMod = false;
  for (const l of lines) {
    const amt = l.price * l.qty;
    total += amt;
    if (isModlica(l.slug)) {
      mod += amt;
      hasMod = true;
    }
  }
  // popust 2+1 se odnosi na modlice, pa se oduzima i od ukupnog zbira i od zbira modlica
  const disc = promoDiscount(lines);
  total -= disc;
  mod -= disc;
  const thrAll = freeThreshold(SITE.freeShippingThreshold);
  const thrMod = SITE.freeShippingThresholdModlice;
  const leftAll = Math.max(0, thrAll - total);
  // pravilo za modlice se prikazuje samo kad u korpi ima bar jedna modlica
  const leftMod = hasMod ? Math.max(0, thrMod - mod) : Infinity;

  if (leftAll === 0 || leftMod === 0) {
    const rule = leftAll === 0 ? "all" : "modlice";
    return { free: true, left: 0, rule, pct: 1 };
  }
  if (leftMod < leftAll) return { free: false, left: leftMod, rule: "modlice", pct: Math.min(1, mod / thrMod) };
  return { free: false, left: leftAll, rule: "all", pct: Math.min(1, total / thrAll) };
}

/** Natpis uz traku: "Još 700 RSD do besplatne dostave za modlice". */
export function shipLeftText(s: ShipStatus, fmt: (n: number) => string, currency: string): string {
  return `Još ${fmt(s.left)} ${currency} do besplatne dostave${s.rule === "modlice" ? " za modlice" : ""}`;
}
