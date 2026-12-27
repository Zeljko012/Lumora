/**
 * Ko dobija januarske mejlove i samo slanje (samo server).
 * Mejl 1: svi kontakti sa pristankom. Mejl 2: isti, bez onih koji su posle mejla 1 poručili slavski pečat ili set na sajtu.
 */
import { Resend } from "resend";
import { SITE } from "../data/site";
import { belgradeDay } from "./popup";
import { buildNewsletter } from "./newsletter";
import { odjavaToken } from "./odjavaToken";
import { sbSelect } from "./supabase";

/**
 * Automatsko slanje kupcima. Dok je false, ništa ne ide kupcima.
 * Željko je 27.12.2026. odobrio slanje: mejl 1 4.1, mejl 2 12.1 (cron u vercel.json). Za zaustavljanje vrati na false.
 */
export const SEND_APPROVED = true;

export const FROM = "Lumora <info@homedecorlumora.com>";

/** Datum slanja po mejlu (po vremenu Srbije). */
const SEND_DAY: Record<string, 1 | 2> = { "2027-01-04": 1, "2027-01-12": 2 };

/** Porudžbine od ovog trenutka (ponoć pred slanje mejla 1) isključuju kupca iz mejla 2. */
const MAIL1_SINCE = "2027-01-03T23:00:00Z";
const SLAVA_SLUG = /pecat-za-slavski|pecat-(zito|kolac)-sa-prezimenom|pecat-sa-prezimenom|slavski-set/;

/** Koji mejl se šalje u ovom trenutku: samo na dan slanja, od 10 do 12 h po Beogradu. */
export function dueMail(now: Date = new Date()): 1 | 2 | null {
  const mail = SEND_DAY[belgradeDay(now)];
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", hour: "2-digit", hourCycle: "h23" }).format(now));
  return mail && hour >= 10 && hour < 12 ? mail : null;
}

export interface Recipient {
  id: string;
  email: string;
}

export async function recipients(mail: 1 | 2): Promise<Recipient[]> {
  const rows = await sbSelect<Recipient>("contacts", "select=id,email&marketing_consent=is.true&email=not.is.null&order=created_at.asc,id.asc&limit=1000");
  const skip = new Set<string>();
  if (mail === 2) {
    const orders = await sbSelect<{ email: string | null; items: { slug?: string }[] | null }>(
      "site_orders",
      `select=email:payload->customer->>email,items:payload->items&created_at=gte.${MAIL1_SINCE}&limit=1000`,
    );
    for (const o of orders) {
      if (o.email && (o.items ?? []).some((i) => SLAVA_SLUG.test(i.slug ?? ""))) skip.add(o.email.trim().toLowerCase());
    }
  }
  const seen = new Set<string>();
  return rows.filter((r) => {
    const email = (r.email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || seen.has(email) || skip.has(email)) return false;
    seen.add(email);
    return true;
  });
}

/** Sve što Resend treba za jedan mejl jednoj osobi (sa njenim linkom za odjavu). */
export function message(mail: 1 | 2, to: string, contactId: string) {
  const unsubscribe = `${SITE.url}/odjava?e=${odjavaToken(contactId)}`;
  const { subject, html, text } = buildNewsletter(mail, unsubscribe);
  return {
    from: FROM,
    to: [to],
    replyTo: SITE.email,
    subject,
    html,
    text,
    headers: { "List-Unsubscribe": `<${unsubscribe}>, <mailto:${SITE.email}?subject=Odjava>` },
  };
}

/**
 * Šalje svakom poseban mejl, u jednom zahtevu (do 100 po zahtevu).
 * Isti ključ za isti mejl: ako se poziv ponovi u roku od 24 h, Resend ne šalje drugi put.
 */
export async function sendNewsletter(mail: 1 | 2, apiKey: string): Promise<{ sent: number; ids: string[] }> {
  const list = await recipients(mail);
  const resend = new Resend(apiKey);
  const ids: string[] = [];
  for (let i = 0; i < list.length; i += 100) {
    const batch = list.slice(i, i + 100).map((r) => message(mail, r.email.trim(), r.id));
    const { data, error } = await resend.batch.send(batch, { idempotencyKey: `slava-2027-mejl-${mail}-${i / 100}` });
    if (error) throw new Error(error.message);
    ids.push(...(data?.data ?? []).map((d) => d.id));
  }
  return { sent: ids.length, ids };
}
