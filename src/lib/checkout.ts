/**
 * Pravila za polja porudžbine (kasa). Isti kod radi u pregledaču (kasa.astro) i na serveru (api/order.ts),
 * pa se porudžbina ne može poslati ni zaobilaženjem stranice: ime, prezime, ulica sa brojem, grad i telefon su obavezni.
 */
const letters = (s: string) => (s.match(/\p{L}/gu) ?? []).length;

export type CheckoutField = "firstName" | "lastName" | "phone" | "email" | "address" | "city" | "zip";

const RULES: Record<CheckoutField, (v: string) => string | null> = {
  firstName: (v) => (letters(v) >= 2 && !/\d/.test(v) ? null : "Unesite ime."),
  lastName: (v) => (letters(v) >= 2 && !/\d/.test(v) ? null : "Unesite prezime."),
  phone: (v) => {
    const t = v.trim();
    const digits = t.replace(/\D/g, "");
    return /^[0-9+\s/().-]+$/.test(t) && digits.length >= 8 && digits.length <= 15
      ? null
      : "Unesite ispravan broj telefona, npr. 064 123 4567.";
  },
  email: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) ? null : "Unesite ispravnu email adresu."),
  address: (v) => {
    const s = v.trim().replace(/\s+/g, " ");
    if (letters(s) < 3) return "Unesite ulicu i broj, npr. Kralja Petra 12.";
    // kućni broj: cifra, ili „bb“ / „bez broja“ kad ulica nema broj
    if (!/\d/.test(s) && !/(^|\s)(bb|b\.b\.|b\/b|bez broja)(\s|$)/i.test(s))
      return "Dodajte kućni broj uz ulicu, npr. Kralja Petra 12 (ili bb).";
    return null;
  },
  city: (v) => (letters(v) >= 2 ? null : "Unesite grad ili mesto."),
  zip: (v) => (/^\d{4,6}$/.test(v.trim()) ? null : "Poštanski broj: 4–6 cifara."),
};

/** Poruka o grešci za polje, ili null ako je u redu. */
export function checkField(name: CheckoutField, value: string): string | null {
  return RULES[name](String(value ?? ""));
}

export const CHECKOUT_FIELDS = Object.keys(RULES) as CheckoutField[];
