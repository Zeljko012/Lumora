import type { APIRoute } from "astro";
import { readOdjavaToken } from "../../lib/odjavaToken";
import { sbUpdate, supabaseConfigured } from "../../lib/supabase";

export const prerender = false;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

/** Odjava sa obaveštenja: gasi marketing_consent za kontakt iz potpisanog linka. */
export const POST: APIRoute = async ({ request }) => {
  let token = "";
  try {
    const raw = await request.text();
    if (raw.length > 500) return json({ ok: false }, 413);
    token = String(JSON.parse(raw).e ?? "");
  } catch {
    return json({ ok: false }, 400);
  }
  if (!supabaseConfigured()) return json({ ok: false }, 503);
  const id = readOdjavaToken(token);
  if (!id) return json({ ok: false }, 400);
  try {
    await sbUpdate("contacts", `id=eq.${id}`, { marketing_consent: false, updated_at: new Date().toISOString() });
  } catch (e) {
    console.error("Odjava nije upisana", e);
    return json({ ok: false }, 502);
  }
  return json({ ok: true });
};
