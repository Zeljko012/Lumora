import { isListed } from "../lib/season";
import type { APIRoute } from "astro";
import { PRODUCTS, CATEGORY_META } from "../data/products";
import { PRODUCT_COPY } from "../data/product-copy";
import { SITE } from "../data/site";
import { SALE, salePrice } from "../lib/sale";

/**
 * Lista proizvoda za Google Merchant Center (RSS 2.0). Adresa: /google-merchant.xml
 * Isti podaci, id-jevi (slug) i JPEG slike kao meta-katalog.csv.ts.
 * Fajl nastaje pri objavljivanju sajta, pa istekli i (posle HOLIDAY_LAST_DAY) praznični proizvodi ispadaju tek pri sledećoj objavi.
 */
const GOOGLE_CATEGORY: Record<string, string> = {
  modlice: "Home & Garden > Kitchen & Dining > Kitchen Tools & Utensils > Cookie Cutters",
  vaze: "Home & Garden > Decor > Vases",
  figure: "Home & Garden > Decor > Figurines",
  svecnjaci: "Home & Garden > Decor > Home Fragrance Accessories > Candle Holders",
  dom: "Home & Garden > Decor",
};

const esc = (v: string | number) =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const tag = (name: string, value: string | number) => `      <g:${name}>${esc(value)}</g:${name}>`;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16) + "Z";

export const GET: APIRoute = () => {
  const now = Date.now();
  const sale = SALE.endsAt > now; // prošlu akciju ne šaljemo
  // zaštićeni likovi (noAds) ne smeju u Google, ni istekli sezonski proizvodi
  const items = PRODUCTS.filter((p) => !p.noAds && isListed(p, now)).map((p) => {
    const img = (n: number) => `${SITE.url}/images/meta/${p.slug}-${n}.jpg`;
    const description = [
      p.lead,
      p.dimension ? p.dimension.replace(/\n/g, ". ") + "." : "",
      `3D štampano u Srbiji po porudžbini, ${SITE.deliveryTime}. Dostupno u ${p.colors.length} boja. Plaćanje pouzećem.`,
    ]
      .filter(Boolean)
      .join(" ");
    return [
      "    <item>",
      tag("id", p.slug),
      tag("title", (PRODUCT_COPY[p.slug]?.title ?? p.name).slice(0, 150)),
      tag("description", description),
      tag("link", `${SITE.url}/proizvod/${p.slug}/`),
      tag("image_link", img(1)),
      ...[2, 3].filter((n) => p.images.length >= n).map((n) => tag("additional_image_link", img(n))),
      tag("availability", "in_stock"),
      tag("condition", "new"),
      tag("price", `${p.price}.00 ${SITE.currency}`),
      ...(sale
        ? [
            tag("sale_price", `${salePrice(p.price)}.00 ${SITE.currency}`),
            tag("sale_price_effective_date", `${iso(SALE.startsAt)}/${iso(SALE.endsAt)}`),
          ]
        : []),
      tag("brand", SITE.name),
      tag("identifier_exists", "no"),
      tag("product_type", CATEGORY_META[p.category].title),
      tag("google_product_category", GOOGLE_CATEGORY[p.category] ?? GOOGLE_CATEGORY.dom),
      tag("custom_label_0", CATEGORY_META[p.category].title),
      "    </item>",
    ].join("\n");
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    `    <title>${esc(SITE.name)}</title>`,
    `    <link>${SITE.url}/</link>`,
    `    <description>${esc(SITE.name)} — lista proizvoda</description>`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
};
