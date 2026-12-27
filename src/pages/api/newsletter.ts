import type { APIRoute } from "astro";
import { createHash } from "node:crypto";
import { Resend } from "resend";
import { dueMail, message, recipients, sendNewsletter, SEND_APPROVED, FROM } from "../../lib/newsletterSend";
import { sbSelect, supabaseConfigured } from "../../lib/supabase";

export const prerender = false;

/**
 * Januarski mejlovi.
 * GET: zove ga Vercel cron na dan slanja. Šalje kupcima samo ako je slanje odobreno (SEND_APPROVED),
 *      samo na zadati datum od 10 do 12 h, i najviše jednom (Resend ključ za ponavljanje).
 * POST: proba i provera, sa jednokratnim ključem (u kodu je samo njegov otisak). Ne šalje kupcima:
 *      {mail, to} šalje jedan [PROBA] mejl; {mail, list:true} samo vraća broj primalaca.
 */
const KEY_HASH = "56bfe4f28a4427cefdce5340e5768af969c0a12a9f8757bce3d3732ce08cae0c";
const KEY_EXPIRES = Date.parse("2027-01-13T00:00:00+01:00");

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

export const POST: APIRoute = async ({ request }) => {
  const key = request.headers.get("x-proba") || "";
  if (Date.now() >= KEY_EXPIRES || createHash("sha256").update(key).digest("hex") !== KEY_HASH) return json({ ok: false }, 401);

  let mail = 0;
  let to = "";
  let list = false;
  try {
    const body = JSON.parse(await request.text());
    mail = Number(body.mail);
    to = String(body.to ?? "").trim().toLowerCase();
    list = body.list === true;
  } catch {
    return json({ ok: false, error: "Neispravan zahtev." }, 400);
  }
  if (mail !== 1 && mail !== 2) return json({ ok: false, error: "Neispravan zahtev." }, 400);
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !supabaseConfigured()) return json({ ok: false, error: "Slanje nije podešeno." }, 503);

  if (list) return json({ ok: true, mail, recipients: (await recipients(mail)).length, approved: SEND_APPROVED });
  if (!/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(to)) return json({ ok: false, error: "Neispravan zahtev." }, 400);

  // pravi link za odjavu ako je adresa u kontaktima; inače link koji nikoga ne menja
  const [contact] = await sbSelect<{ id: string }>("contacts", `select=id&email=eq.${encodeURIComponent(to)}&limit=1`);
  const m = message(mail, to, contact?.id ?? "00000000-0000-0000-0000-000000000000");
  const { data, error } = await new Resend(apiKey).emails.send({ ...m, subject: `[PROBA] ${m.subject}` });
  if (error) return json({ ok: false, error: error.message }, 502);
  return json({ ok: true, id: data?.id, from: FROM, inContacts: !!contact });
};

export const GET: APIRoute = async () => {
  const mail = dueMail();
  if (!SEND_APPROVED || !mail) return json({ ok: true, sent: 0, reason: SEND_APPROVED ? "not-due" : "not-approved" });
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !supabaseConfigured()) return json({ ok: false, error: "Slanje nije podešeno." }, 503);
  try {
    const result = await sendNewsletter(mail, apiKey);
    console.log("NEWSLETTER POSLAT", mail, result.sent, result.ids.join(","));
    return json({ ok: true, mail, sent: result.sent });
  } catch (e) {
    console.error("Newsletter nije poslat", mail, e);
    return json({ ok: false }, 502);
  }
};
