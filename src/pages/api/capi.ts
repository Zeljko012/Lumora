// Meta Conversions API: isti događaji koje šalje pixel iz pregledača šalju se i sa servera, sa istim
// event_id, pa ih Meta spaja u jedan. Zove ga samo src/lib/pixel.ts, tek posle „Prihvatam" na banneru.
// Šalje se: IP adresa, vrsta pregledača i Meta oznake (_fbp, _fbc). Ime, adresa, telefon i mejl se ne šalju.
// Potrebno u Vercel-u: META_CAPI_TOKEN (Events Manager → Settings → Conversions API). Bez njega ne radi ništa.
import type { APIRoute } from "astro";
import { SITE } from "../../data/site";

export const prerender = false;

const GRAPH = "https://graph.facebook.com/v25.0";
const EVENTS = new Set(["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"]);
const ORIGIN = new URL(SITE.url).origin;

const noContent = () => new Response(null, { status: 204 });
const text = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 && v.length <= max ? v : undefined);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 10_000_000 ? v : undefined);

/** Propušta samo polja koja pixel stvarno šalje, da niko ne može da doda nešto svoje. */
function customData(raw: unknown): Record<string, unknown> {
  const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const ids = Array.isArray(d.content_ids) ? d.content_ids.slice(0, 50).map((x) => text(x, 100)).filter(Boolean) : undefined;
  const contents = Array.isArray(d.contents)
    ? d.contents.slice(0, 50).map((c) => ({ id: text(c?.id, 100), quantity: num(c?.quantity), item_price: num(c?.item_price) }))
    : undefined;
  return {
    content_ids: ids?.length ? ids : undefined,
    contents: contents?.length ? contents : undefined,
    content_type: text(d.content_type, 40),
    content_name: text(d.content_name, 200),
    num_items: num(d.num_items),
    value: num(d.value),
    currency: num(d.value) === undefined ? undefined : SITE.currency,
  };
}

export const POST: APIRoute = async ({ request }) => {
  const token = process.env.META_CAPI_TOKEN;
  // samo sa našeg sajta (probne adrese ne šalju Meta-i ništa)
  if (!token || request.headers.get("origin") !== ORIGIN) return noContent();

  let body: { name?: string; id?: string; url?: string; data?: unknown; fbp?: string; fbc?: string };
  try {
    const raw = await request.text();
    if (raw.length > 8000) return noContent();
    body = JSON.parse(raw);
  } catch {
    return noContent();
  }

  const name = String(body.name || "");
  const id = text(body.id, 100);
  const url = text(body.url, 500);
  const ua = request.headers.get("user-agent") || "";
  if (!EVENTS.has(name) || !id || !url?.startsWith(`${ORIGIN}/`) || !ua) return noContent();

  const event = {
    event_name: name,
    event_time: Math.floor(Date.now() / 1000),
    event_id: id,
    action_source: "website",
    event_source_url: url,
    user_data: {
      client_ip_address: request.headers.get("x-forwarded-for")?.split(",")[0].trim() || undefined,
      client_user_agent: ua,
      fbp: text(body.fbp, 200),
      fbc: text(body.fbc, 500),
    },
    custom_data: customData(body.data),
  };

  try {
    const res = await fetch(`${GRAPH}/${SITE.metaPixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [event], access_token: token }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) console.error("Meta CAPI", res.status, (await res.text()).slice(0, 300));
  } catch (e) {
    console.error("Meta CAPI nije poslat", e instanceof Error ? e.message : e);
  }
  return noContent();
};

/** Provera da li je token unet (bez otkrivanja vrednosti). */
export const GET: APIRoute = () =>
  new Response(JSON.stringify({ ok: true, enabled: !!process.env.META_CAPI_TOKEN }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
