/**
 * Podaci koje daje vlasnik. Prazno polje se nigde ne prikazuje.
 * Popunjeno se vidi u podnožju, na strani Kontakt i u Uslovima korišćenja.
 */
export const SELLER = {
  /** pun naziv firme ili radnje */
  name: "",
  /** adresa sedišta */
  address: "",
  /** matični broj */
  mb: "",
  pib: "",
  /** true = u sistemu PDV-a, false = nije; null = još nije uneto */
  pdv: null as boolean | null,
};

/** Priča na strani "O nama". Prikazuje se tek kad postoji tekst priče. */
export const ABOUT = {
  name: "",
  story: "",
  /** slika radionice, npr. "/images/radionica.webp" */
  photo: "",
};

export function sellerRows(): { label: string; value: string }[] {
  const rows = [
    { label: "Naziv", value: SELLER.name },
    { label: "Sedište", value: SELLER.address },
    { label: "Matični broj", value: SELLER.mb },
    { label: "PIB", value: SELLER.pib },
    { label: "PDV", value: SELLER.pdv === null ? "" : SELLER.pdv ? "u sistemu PDV-a" : "nije u sistemu PDV-a" },
  ];
  return rows.filter((r) => r.value.trim());
}
