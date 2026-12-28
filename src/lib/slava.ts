/** Rokovi za slavske porudžbine. `until` je poslednji dan za poručivanje (po vremenu u Srbiji). */
export const SLAVA_DEADLINES = [
  { slava: "Jovanjdan 20.1.", by: "10.1.", until: "2027-01-10" },
  { slava: "Savindan 27.1.", by: "17.1.", until: "2027-01-17" },
] as const;

export const deadlineText = (d: (typeof SLAVA_DEADLINES)[number]): string => `${d.slava} – poručite do ${d.by}`;

/** Trenutak posle kog se rok sakriva (za data-until, v. SaleKit). */
export const deadlineEnd = (until: string): string => `${until}T23:59:59+01:00`;

/** Poslednji dan sa nekim važećim rokom. */
export const SLAVA_LAST_DAY: string = SLAVA_DEADLINES[SLAVA_DEADLINES.length - 1].until;
