/**
 * Akcija (Crni petak): jedno mesto za pravila. Sajt je statičan, pa se akcija uključuje i isključuje u pregledaču
 * po vremenu (bez novog objavljivanja): od `startsAt` do `endsAt` se prikazuju akcijske cene, traka, odbrojavanje...
 *
 * Probni prikaz pre početka: dodaj `?sale=1` na adresu sajta (isključuje se sa `?sale=0`). Važi samo u tom pregledaču.
 * Za sledeću akciju promeni samo ovaj objekat (datume, procenat, prag besplatne dostave).
 */
export const SALE = {
  name: "Crni petak",
  /** procenat popusta na sve cene */
  percent: 20,
  /** početak: petak 27. novembra u ponoć (beogradsko vreme) */
  startsAt: Date.parse("2026-11-27T00:00:00+01:00"),
  /** kraj: nedelja 29. novembra u ponoć (= ponedeljak 00:00) */
  endsAt: Date.parse("2026-11-30T00:00:00+01:00"),
  /** prag besplatne dostave dok traje akcija (inače SITE.freeShippingThreshold) */
  freeShipping: 5000,
  /** do kada traje, rečima, za sve natpise */
  untilText: "do nedelje u ponoć",
} as const;

/** Akcija je prošla u trenutku objavljivanja: njeni natpisi i cene se tada uopšte ne ugrađuju u stranice. */
export const SALE_OVER = Date.now() >= SALE.endsAt;

/** Akcijska cena: 1200 -> 960 */
export function salePrice(price: number): number {
  return Math.round((price * (100 - SALE.percent)) / 100);
}

/** Da li je akcija u vremenskom prozoru (po serverskom ili klijentskom satu). */
export function inSaleWindow(now = Date.now()): boolean {
  return now >= SALE.startsAt && now < SALE.endsAt;
}

/** Da li se akcija trenutno prikazuje (u pregledaču: vreme ili probni `?sale=1`). */
export function saleOn(now = Date.now()): boolean {
  if (typeof document !== "undefined") {
    const flag = document.documentElement.dataset.sale;
    if (flag) return flag === "on";
  }
  return inSaleWindow(now);
}

/** Cena koju kupac plaća sada. */
export function effPrice(price: number): number {
  return saleOn() ? salePrice(price) : price;
}

/** Prag besplatne dostave sada (5.000 u akciji, inače običan). */
export function freeThreshold(regular: number): number {
  return saleOn() ? Math.min(regular, SALE.freeShipping) : regular;
}
