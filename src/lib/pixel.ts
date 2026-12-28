// Meta Pixel (Facebook/Instagram oglasi). Učitava se TEK posle saglasnosti posetioca (baner za kolačiće),
// i nikad za vlasnika (prijavljen u aplikaciju u istom pregledaču), na probnim adresama ili uz ?notrack.
// Identifikator proizvoda u događajima je `slug` (isti kao sku u šemi) — u Meta katalogu mora biti isti ID.
import { SITE } from "../data/site";
import noAdsList from "../data/no-ads.json";

// proizvodi sa zaštićenim likovima (noAds) se nikad ne javljaju Meta-i kao proizvodi, da ih ne uči za reklame
const NO_ADS = new Set<string>(noAdsList);

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: unknown;
};
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const KEY = "lumora.consent";
export type Consent = "granted" | "denied" | null;

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: Consent): void {
  try {
    if (v) localStorage.setItem(KEY, v);
    else localStorage.removeItem(KEY);
  } catch {
    /* privatni režim: izbor važi samo dok je stranica otvorena */
  }
  window.dispatchEvent(new Event("lumora:consent"));
}

/** true = ovde se nikad ne meri (vlasnik, probna adresa, ?notrack, "Do Not Track"). */
export function measuringBlocked(): boolean {
  if (typeof window === "undefined") return true;
  // ?pxtest=1 uključuje merenje u ovoj kartici i za vlasnika (za proveru Meta Pixel Helper-om); traje dok se kartica ne zatvori
  try {
    if (new URLSearchParams(location.search).has("pxtest")) sessionStorage.setItem("lumora.pxtest", "1");
    if (sessionStorage.getItem("lumora.pxtest")) return false;
  } catch {
    /* bez sessionStorage-a nema provere */
  }
  const host = location.hostname;
  const local = host === "localhost" || host === "127.0.0.1" || host.endsWith(".github.io");
  // lumora.pxDebug: samo za proveru na lokalnom računaru
  if (local && !localStorage.getItem("lumora.pxDebug")) return true;
  if (navigator.doNotTrack === "1") return true;
  try {
    if (new URLSearchParams(location.search).has("notrack")) localStorage.setItem("lumora.noTrack", "1");
    if (localStorage.getItem("lumora.noTrack")) return true;
    if (localStorage.getItem("lumora.auth")) return true;
  } catch {
    /* bez localStorage-a meri se samo uz saglasnost */
  }
  return false;
}

type Pending = [string, Record<string, unknown> | undefined, Record<string, unknown> | undefined];
const pending: Pending[] = [];
let loaded = false;

function load(): void {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  // standardni Meta kod
  const w = window;
  if (!w.fbq) {
    // isto kao originalni Meta kod: red čuva `arguments` objekte
    const n: Fbq = function () {
      // eslint-disable-next-line prefer-rest-params
      if (n.callMethod) n.callMethod.apply(n, arguments as unknown as unknown[]);
      // eslint-disable-next-line prefer-rest-params
      else (n.queue as unknown[]).push(arguments);
    } as Fbq;
    if (!w._fbq) w._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    w.fbq = n;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
  }
  w.fbq!("init", SITE.metaPixelId);
  send("PageView");
}

function cookie(name: string): string | undefined {
  return document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];
}

/** Oznaka klika na oglas: kolačić koji pravi Meta, ili iz adrese ako ga još nema. */
function clickId(): string | undefined {
  const saved = cookie("_fbc");
  if (saved) return saved;
  const id = new URLSearchParams(location.search).get("fbclid");
  return id ? `fb.1.${Date.now()}.${id}` : undefined;
}

/** Adresa stranice bez ličnih oznaka (ostaju samo oznake oglasa). */
function pageUrl(): string {
  const q = [...new URLSearchParams(location.search)].filter(([k]) => k === "fbclid" || k.startsWith("utm_"));
  return location.origin + location.pathname + (q.length ? `?${new URLSearchParams(q)}` : "");
}

/** Isti događaj preko našeg servera (Conversions API, v. pages/api/capi.ts). */
function relay(name: string, id: string, data?: Record<string, unknown>): void {
  const url = pageUrl();
  const fbc = clickId();
  const post = () =>
    void fetch("/api/capi", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, id, url, data, fbp: cookie("_fbp"), fbc }),
    }).catch(() => {});
  // Meta pravi _fbp tek kad se njen kod učita; malo se sačeka da događaj ne ode bez te oznake
  if (cookie("_fbp")) post();
  else window.setTimeout(post, 1500);
}

/** Jedan događaj, i iz pregledača i sa servera, sa istim eventID (Meta ih broji kao jedan). */
function send(event: string, params?: Record<string, unknown>, opts?: Record<string, unknown>): void {
  const eventID = String(opts?.eventID ?? `${event}.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 10)}`);
  window.fbq!("track", event, params ?? {}, { ...opts, eventID });
  relay(event, eventID, params);
}

function flush(): void {
  while (pending.length) {
    const [event, params, opts] = pending.shift()!;
    send(event, params, opts);
  }
}

/**
 * Skida noAds proizvode iz content_ids / contents. Ako je događaj bio samo o takvim proizvodima
 * (ViewContent, AddToCart), ne šalje se uopšte; kupovina i kasa se šalju bez tih proizvoda (vrednost ostaje).
 */
function stripNoAds(event: string, params?: Record<string, unknown>): Record<string, unknown> | null | undefined {
  const ids = params?.content_ids;
  if (!Array.isArray(ids) || !ids.some((id) => NO_ADS.has(String(id)))) return params;
  const rest = ids.filter((id) => !NO_ADS.has(String(id)));
  const contents = Array.isArray(params!.contents)
    ? (params!.contents as { id?: unknown }[]).filter((c) => !NO_ADS.has(String(c?.id)))
    : undefined;
  if (!rest.length && (event === "ViewContent" || event === "AddToCart")) return null;
  const out: Record<string, unknown> = { ...params, content_ids: rest };
  if (contents) out.contents = contents;
  if (!rest.length) {
    delete out.content_ids;
    delete out.contents;
    delete out.content_type;
    delete out.content_name;
  }
  return out;
}

/** Šalje događaj Meta-i ako je posetilac dozvolio; ako se još nije izjasnio, čeka odgovor. */
export function px(event: string, params0?: Record<string, unknown>, opts?: Record<string, unknown>): void {
  if (typeof window === "undefined" || measuringBlocked()) return;
  const params = stripNoAds(event, params0);
  if (params === null) return;
  const c = getConsent();
  if (c === "denied") return;
  if (c === "granted") {
    load();
    send(event, params, opts);
  } else {
    pending.push([event, params, opts]);
  }
}

if (typeof window !== "undefined" && !measuringBlocked()) {
  if (getConsent() === "granted") load();
  window.addEventListener("lumora:consent", () => {
    if (measuringBlocked()) return;
    if (getConsent() === "granted") {
      load();
      flush();
    } else {
      pending.length = 0;
    }
  });
}
