/**
 * Koji popup se prikazuje i sa kojim rokovima. Sve se računa u pregledaču po datumu u Srbiji,
 * pa se prozor menja sam, bez novog objavljivanja.
 */
import { SLAVA_DEADLINES, SLAVA_LAST_DAY, deadlineText } from "./slava";

export type PopupVariant = "slava" | "valentin";

/** Današnji datum u Srbiji, "GGGG-MM-DD" (takvi zapisi se porede kao tekst). */
export function belgradeDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/**
 * Popup postoji samo dok ima rok do kog se može poručiti: slava do poslednjeg roka (slava.ts),
 * Dan zaljubljenih od 28.1. do 8.2. Van toga se ne prikazuje.
 */
export function popupVariant(day: string): PopupVariant | null {
  if (day <= SLAVA_LAST_DAY) return "slava";
  if (day >= "2027-01-28" && day <= "2027-02-08") return "valentin";
  return null;
}

export function slavaNote(day: string): string {
  if (day > SLAVA_LAST_DAY) return "Za sledeće slave: pečati za 20 svetaca.";
  const deadlines = SLAVA_DEADLINES.filter((d) => day <= d.until).map(deadlineText);
  return [...deadlines, "Imamo pečate za 20 svetaca."].join(" · ");
}

export function valentinNote(day: string, deliveryTime: string): string {
  const base = `Izrada ${deliveryTime}`;
  return day <= "2027-02-08" ? `${base} · poručite do 8.2. da stigne na vreme.` : `${base}.`;
}
