// Dodatne slike proizvoda (samo pri gradnji sajta). Slika se prikazuje čim njen fajl postoji u
// public/images/products/<proizvod>/: u-ruci.webp, tekstura.webp, boja-bela.webp, boja-crna.webp…
import { existsSync } from "node:fs";
import { join } from "node:path";

export interface Photo {
  src: string;
  zoom: string;
  alt: string;
}

/** ime fajla za svaku boju iz PRODUCT_COLORS */
export const COLOR_FILES: Record<string, string> = {
  white: "boja-bela",
  beige: "boja-bez",
  gray: "boja-siva",
  black: "boja-crna",
  pink: "boja-roze",
  green: "boja-zelena",
  red: "boja-crvena",
};

function photo(slug: string, file: string, alt: string): Photo | null {
  const dir = join(import.meta.env.PROJECT_ROOT ?? process.cwd(), "public", "images", "products", slug);
  if (!existsSync(join(dir, `${file}.webp`))) return null;
  const url = `/images/products/${slug}/${file}`;
  return { src: `${url}.webp`, zoom: existsSync(join(dir, `${file}-lg.webp`)) ? `${url}-lg.webp` : `${url}.webp`, alt };
}

export function extraPhotos(slug: string, name: string): Photo[] {
  return [photo(slug, "u-ruci", `${name} u ruci, za poređenje veličine`), photo(slug, "tekstura", `${name}: krupan plan površine`)].filter(
    (x): x is Photo => !!x,
  );
}

export function colorPhotos(slug: string, name: string, colors: readonly { key: string; label: string }[]): Record<string, Photo> {
  const out: Record<string, Photo> = {};
  for (const c of colors) {
    const x = COLOR_FILES[c.key] && photo(slug, COLOR_FILES[c.key], `${name}, boja: ${c.label.toLowerCase()}`);
    if (x) out[c.key] = x;
  }
  return out;
}
