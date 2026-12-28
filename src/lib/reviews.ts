import raw from "../data/recenzije.txt?raw";

export interface Review {
  slug: string;
  name: string;
  date: string;
  text: string;
  photo?: string;
}

const KEYS: Record<string, string> = { proizvod: "slug", ime: "name", datum: "date", tekst: "text", slika: "photo" };

/** Čita recenzije.txt. Nepotpun blok se preskače, uz upozorenje pri gradnji sajta. */
export function parseReviews(src: string): Review[] {
  const out: Review[] = [];
  for (const block of src.replace(/\r/g, "").split(/\n\s*\n/)) {
    const r: Record<string, string> = {};
    let last = "";
    for (const line of block.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"))) {
      const m = line.match(/^\s*(proizvod|ime|datum|tekst|slika)\s*:\s*(.*)$/i);
      if (m) {
        last = KEYS[m[1].toLowerCase()];
        r[last] = m[2].trim();
      } else if (last === "text") r.text += " " + line.trim();
    }
    if (!Object.keys(r).length) continue;
    // može cela adresa proizvoda ili samo njegov deo
    r.slug = (r.slug || "").replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop() || "";
    if (r.slug && r.name && r.date && r.text) out.push(r as unknown as Review);
    else console.warn("[recenzije] preskočen nepotpun blok:", JSON.stringify(r));
  }
  return out;
}

const REVIEWS = parseReviews(raw);
export const reviewsFor = (slug: string): Review[] => REVIEWS.filter((r) => r.slug === slug);
