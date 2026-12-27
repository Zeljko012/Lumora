import type { APIRoute } from "astro";
import { createHash } from "node:crypto";
import { Resend } from "resend";
import { SITE } from "../../data/site";
import { buildNewsletter } from "../../lib/newsletter";
import { odjavaToken } from "../../lib/odjavaToken";
import { sbSelect, supabaseConfigured } from "../../lib/supabase";

export const prerender = false;

/**
 * Probni mejl: šalje JEDAN mejl (naslov počinje sa [PROBA]) na zadatu adresu. Slanje kupcima ovde ne postoji.
 * Zaštićeno jednokratnim ključem (u kodu je samo njegov otisak) koji prestaje da važi 3.1.2027.
 */
const KEY_HASH = "56bfe4f28a4427cefdce5340e5768af969c0a12a9f8757bce3d3732ce08cae0c";
const KEY_EXPIRES = Date.parse("2027-01-03T00:00:00+01:00");
const FROM = "Lumora <info@homedecorlumora.com>";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

export const POST: APIRoute = async ({ request }) => {
  const key = request.headers.get("x-proba") || "";
  if (Date.now() >= KEY_EXPIRES || createHash("sha256").update(key).digest("hex") !== KEY_HASH) return json({ ok: false }, 401);

  let mail = 0;
  let to = "";
  try {
    const body = JSON.parse(await request.text());
    mail = Number(body.mail);
    to = String(body.to ?? "").trim().toLowerCase();
  } catch {
    return json({ ok: false, error: "Neispravan zahtev." }, 400);
  }
  if ((mail !== 1 && mail !== 2) || !/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(to)) return json({ ok: false, error: "Neispravan zahtev." }, 400);
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !supabaseConfigured()) return json({ ok: false, error: "Slanje nije podešeno." }, 503);

  // pravi link za odjavu ako je adresa u kontaktima; inače link koji nikoga ne menja
  const [contact] = await sbSelect<{ id: string }>("contacts", `select=id&email=eq.${encodeURIComponent(to)}&limit=1`);
  const unsubscribe = `${SITE.url}/odjava?e=${odjavaToken(contact?.id ?? "00000000-0000-0000-0000-000000000000")}`;
  const { subject, html, text } = buildNewsletter(mail, unsubscribe);
  const { data, error } = await new Resend(apiKey).emails.send({
    from: FROM,
    to: [to],
    replyTo: SITE.email,
    subject: `[PROBA] ${subject}`,
    html,
    text,
    headers: { "List-Unsubscribe": `<${unsubscribe}>, <mailto:${SITE.email}?subject=Odjava>` },
  });
  if (error) return json({ ok: false, error: error.message }, 502);
  return json({ ok: true, id: data?.id, from: FROM, inContacts: !!contact });
};
