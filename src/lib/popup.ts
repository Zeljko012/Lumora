/**
 * Koji popup se prikazuje i sa kojim rokovima. Sve se računa u pregledaču po datumu u Srbiji,
 * pa se prozor menja sam, bez novog objavljivanja.
 */
export type PopupVariant = "slava" | "valentin";

/** Današnji datum u Srbiji, "GGGG-MM-DD" (takvi zapisi se porede kao tekst). */
export function belgradeDay(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/**
 * Popup postoji samo dok ima rok do kog se može poručiti: slava do 17.1. (rok za Savindan),
 * Dan zaljubljenih od 28.1. do 8.2. Van toga se ne prikazuje.
 */
export function popupVariant(day: string): PopupVariant | null {
  if (day <= "2027-01-17") return "slava";
  if (day >= "2027-01-28" && day <= "2027-02-08") return "valentin";
  return null;
}

export function slavaNote(day: string): string {
  if (day > "2027-01-17") return "Za sledeće slave: pečati za 20 svetaca.";
  const deadlines = [day <= "2027-01-10" ? "Jovanjdan 20.1. – poručite do 10.1." : "", "Savindan 27.1. – poručite do 17.1."];
  return [...deadlines.filter(Boolean), "Imamo pečate za 20 svetaca."].join(" · ");
}

export function valentinNote(day: string, deliveryTime: string): string {
  const base = `Izrada ${deliveryTime}`;
  return day <= "2027-02-08" ? `${base} · poručite do 8.2. da stigne na vreme.` : `${base}.`;
}
