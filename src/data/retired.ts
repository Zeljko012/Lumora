// Stavke koje više nisu u katalogu, a mogu da postoje u korpama napravljenim ranije (korpa je u pregledaču i ne ističe).
// Server (api/order.ts) ih i dalje prima; sve ostale nepoznate stavke odbija.
import { PRODUCTS, type Product } from "./products";

/** Ono što je serveru potrebno da sam sastavi naziv i cenu stavke. */
export type Sellable = Pick<Product, "slug" | "name" | "price" | "options" | "choice" | "surname">;

/** Proizvod kome je promenjen slug (9.12.2026): stara stavka prelazi na novi. */
const RENAMED = new Map([["namrgodeni-patuljak", "grinch-figura"]]);

const SAINTS: Record<string, string> = {
  "sveti-nikola": "Sveti Nikola",
  "sveti-sava": "Sveti Sava",
  jovanjdan: "Jovanjdan",
  "ic-xc-nika": "IC XC NIKA",
};

const stamp = (slug: string, name: string): Sellable => ({ slug, name, price: 890, surname: { required: true, extra: 0 } });

/** Pojedinačni pečati sa prezimenom (14–18.12.2026), isti spisak kao RETIRED u scripts/slava-novi.mjs. */
export const RETIRED_STAMPS: Sellable[] = [
  ...["sveti-nikola", "sveti-sava", "jovanjdan", "ic-xc-nika"].map((x) =>
    stamp(`pecat-sa-prezimenom-kolac-${x}`, `Pečat za slavski kolač sa prezimenom – ${SAINTS[x]}`),
  ),
  ...["sveti-nikola", "sveti-sava", "jovanjdan"].map((x) =>
    stamp(`pecat-sa-prezimenom-zito-${x}`, `Pečat za žito sa prezimenom – ${SAINTS[x]} (Ø 110 mm)`),
  ),
];

export function findSellable(slug: string): Sellable | undefined {
  const s = RENAMED.get(slug) ?? slug;
  return PRODUCTS.find((p) => p.slug === s) ?? RETIRED_STAMPS.find((p) => p.slug === s);
}
