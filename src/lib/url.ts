/**
 * Prefiksuje apsolutne putanje baznom putanjom sajta.
 * Na Vercel-u / lokalno je BASE_URL "/", pa je no-op.
 * Na GitHub Pages (podfolder /Lumora/) dodaje prefiks.
 */
import { SITE } from "../data/site";

const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");

export function withBase(path: string): string {
  if (!path || path[0] !== "/") return path;
  return BASE + pagePath(path);
}

/** Stranice se svuda pišu sa kosom crtom na kraju (kao canonical i sitemap). Fajlovi, /api i /admin ostaju kako jesu. */
export function pagePath(path: string): string {
  const i = path.search(/[?#]/);
  const base = i < 0 ? path : path.slice(0, i);
  if (base.endsWith("/") || /\.[a-z0-9]+$/i.test(base) || /^\/(api|admin)(\/|$)/.test(base)) return path;
  return `${base}/${i < 0 ? "" : path.slice(i)}`;
}

/** Puna adresa stranice za strukturisane podatke i mejlove. */
export const siteUrl = (path: string): string => new URL(pagePath(path), SITE.url).href;

/** Da li je `href` trenutna putanja (poredi bez bazne putanje). */
export function isCurrentPath(pathname: string, href: string): boolean {
  const strip = (p: string) =>
    ("/" + p.replace(BASE, "").replace(/^\/+/, "")).replace(/\/+$/, "") || "/";
  const a = strip(pathname);
  const b = strip(href);
  return b === "/" ? a === "/" : a === b || a.startsWith(b + "/");
}
