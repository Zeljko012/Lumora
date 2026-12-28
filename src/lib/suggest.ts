/**
 * Šta ponuditi uz ono što je u korpi (najviše 2 predloga). Pravila po vrsti proizvoda,
 * nikad nešto što je već u korpi, a jeftinije od artikla iz korpe ima prednost.
 */
export interface Suggestable {
  slug: string;
  /** cena koju kupac sada plaća */
  price: number;
  cat: "vaze" | "figure" | "svecnjaci" | "dom" | "modlice";
  /** tema modlice (slava, crtani, bozic…) */
  theme?: string;
  /** praznična ponuda: nudi se samo uz proizvode iz iste ponude */
  col?: string;
  /** preporučeni i najprodavaniji idu prvi */
  top?: boolean;
  /** delovi seta */
  parts?: string[];
  /** ne sme se nuditi (nema sliku ili više nije u prodaji) */
  off?: boolean;
}

const BUBBLE = "bubble-svecnjak";
const SRCE = "srce-svecnjak";
const PAR = "zaljubljeni-par-figura";
const KOLAC = "pecat-kolac-sa-prezimenom";
const ZITO = "pecat-zito-sa-prezimenom";

export const isStamp = (slug: string) => /-pecat-za-slavski-kolac$/.test(slug) || slug === KOLAC || slug === ZITO;

/** Svaki niz je jedno "mesto" za predlog, poređan po prednosti. */
function slots<T extends Suggestable>(a: T, all: T[]): T[][] {
  const bySlug = (...s: string[]) => s.map((x) => all.find((c) => c.slug === x)).filter(Boolean) as T[];
  const pool = (test: (c: T) => boolean) =>
    all.filter((c) => c.slug !== a.slug && c.col === a.col && test(c)).sort((x, y) => Number(!!y.top) - Number(!!x.top) || y.price - x.price);

  if (a.cat === "modlice") {
    if (a.theme !== "slava") {
      const same = pool((c) => c.cat === "modlice" && c.theme === a.theme);
      return [same, same];
    }
    const sets = all.filter((c) => c.theme === "slava" && c.parts && c.slug !== a.slug).sort((x, y) => x.price - y.price);
    const stamps = bySlug(KOLAC, ZITO);
    const motifs = pool((c) => c.theme === "slava" && !c.parts && !isStamp(c.slug) && !a.parts?.includes(c.slug));
    if (isStamp(a.slug)) return [sets, stamps];
    if (a.parts) return [stamps.filter((s) => !a.parts!.includes(s.slug)), motifs];
    return [sets, [...stamps, ...motifs]];
  }
  const vases = pool((c) => c.cat === "vaze");
  const figures = pool((c) => c.cat === "figure");
  if (a.cat === "vaze") return [bySlug(BUBBLE), [...vases, ...figures]];
  if (a.cat === "figure") {
    return a.slug === PAR ? [bySlug(SRCE), [...bySlug(BUBBLE), ...figures]] : [bySlug(BUBBLE), [...bySlug(SRCE), ...figures]];
  }
  if (a.cat === "svecnjaci") return [vases, figures];
  return [bySlug(BUBBLE), [...figures, ...vases]];
}

export function suggest<T extends Suggestable>(
  cart: { slug: string; price: number }[],
  all: T[],
  /** prvo predlozi uz modlice (kad do besplatne dostave za modlice fali najmanje) */
  modliceFirst = false,
  max = 2,
): T[] {
  const info = new Map(all.map((c) => [c.slug, c]));
  // ono što je već u korpi, uključujući delove setova
  const taken = new Set<string>();
  for (const it of cart) {
    taken.add(it.slug);
    info.get(it.slug)?.parts?.forEach((s) => taken.add(s));
  }
  const anchors = [...cart]
    .sort((x, y) => (modliceFirst ? Number(info.get(y.slug)?.cat === "modlice") - Number(info.get(x.slug)?.cat === "modlice") : 0) || y.price - x.price)
    .flatMap((it) => {
      const c = info.get(it.slug);
      return c ? [{ ...c, price: it.price }] : [];
    });

  // set se ne nudi ako je neki njegov deo već u korpi (kupio bi to dvaput)
  const overlaps = (c: T) => !!c.parts?.some((s) => taken.has(s));
  const out: T[] = [];
  for (const a of anchors) {
    for (const slot of slots(a as T, all)) {
      if (out.length >= max) return out;
      const free = slot.filter((c) => !c.off && !taken.has(c.slug) && !overlaps(c));
      const pick = free.find((c) => c.price < a.price) ?? free[0];
      if (!pick) continue;
      out.push(pick);
      taken.add(pick.slug);
    }
  }
  return out;
}
