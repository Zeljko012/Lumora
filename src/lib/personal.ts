// Prilagođavanje po porudžbini (izbor sveca, prezime na pečatu). Isti kod radi u pregledaču i na serveru.

export const SURNAME_MAX = 16;
/** 2–16 znakova: slova (latinica ili ćirilica), razmak i crtica; počinje i završava slovom. */
const SURNAME_RE = /^[\p{Script=Latin}\p{Script=Cyrillic}][\p{Script=Latin}\p{Script=Cyrillic} -]{0,14}[\p{Script=Latin}\p{Script=Cyrillic}]$/u;

export const cleanSurname = (s: unknown): string => String(s ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
export const validSurname = (s: string): boolean => SURNAME_RE.test(s);

export interface SurnameConfig {
  required: boolean;
  /** doplata u RSD za prezime (posle freeUntil) */
  extra: number;
  /** do ovog trenutka prezime je besplatno */
  freeUntil?: string;
}

/** Doplata za upisano prezime u datom trenutku. */
export function surnameExtra(cfg: SurnameConfig | undefined, now = Date.now()): number {
  if (!cfg?.extra) return 0;
  if (cfg.freeUntil && now <= Date.parse(cfg.freeUntil)) return 0;
  return cfg.extra;
}

export const CHOICE_MAX = 20;
/** Upisan svetac ("Drugi svetac"): 2–20 znakova, ista pravila kao za prezime. */
const CUSTOM_RE = /^[\p{Script=Latin}\p{Script=Cyrillic}][\p{Script=Latin}\p{Script=Cyrillic} -]{0,18}[\p{Script=Latin}\p{Script=Cyrillic}]$/u;
export const validCustomChoice = (s: string): boolean => CUSTOM_RE.test(s);

export interface ChoiceConfig {
  label: string;
  values: string[];
  /** naziv opcije "nešto drugo": kupac tada sam upisuje tekst */
  other?: string;
}

export const validChoice = (cfg: ChoiceConfig, v: string): boolean => cfg.values.includes(v) || (!!cfg.other && validCustomChoice(v));

/** Naziv stavke sa izborom kupca: tako se vidi u korpi, na kasi, u mejlu i u aplikaciji. */
export function personalName(base: string, p: { choice?: string; surname?: string }): string {
  return [base, p.choice, p.surname ? `prezime: ${p.surname}` : ""].filter(Boolean).join(" · ");
}
