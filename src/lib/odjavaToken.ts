// Link za odjavu: id kontakta + potpis. Bez mejl adrese u linku, a tuđ link se ne može napraviti.
// Potpisuje se tajnim serverskim ključem, pa se koristi samo na serveru.
import { createHmac, timingSafeEqual } from "node:crypto";

const sign = (id: string) =>
  createHmac("sha256", process.env.SUPABASE_SERVICE_KEY || "").update(`odjava:${id}`).digest("base64url").slice(0, 32);

export const odjavaToken = (id: string) => `${id}.${sign(id)}`;

/** Vraća id kontakta ako je potpis ispravan, inače null. */
export function readOdjavaToken(token: string): string | null {
  const [id, mac, extra] = token.split(".");
  if (extra !== undefined || !mac || !/^[0-9a-f-]{36}$/.test(id) || !process.env.SUPABASE_SERVICE_KEY) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
