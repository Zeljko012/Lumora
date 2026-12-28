/**
 * Mejlovi kupcima za januarske slave (tekst iz odobrenog nacrta; dani u nedelji ispravljeni za 2027).
 * Mejl 1: za sve sa pristankom. Mejl 2 (Savindan): onima koji posle mejla 1 nisu poručili slavski pečat.
 * HTML je sa tabelama i stilovima na samim elementima, jer mejl programi ne podržavaju drugo.
 */
import { SITE } from "../data/site";

const GREEN = "#4b6b5c";
const SANS = "font-family:Arial,Helvetica,sans-serif;";
const url = (path: string) => `${SITE.url}${path}`;
const img = (file: string) => url(`/images/meta/${file}.jpg`);
const product = (slug: string) => url(`/proizvod/${slug}/`);

const p = (html: string, extra = "") => `<p style="${SANS}font-size:16px;line-height:1.6;color:#2b2b2b;margin:0 32px 14px;${extra}">${html}</p>`;
const box = (html: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:8px 32px 18px"><div style="${SANS}background:#ffffff;border-radius:6px;padding:14px 18px;font-size:15px;line-height:1.7;color:#2b2b2b">${html}</div></td></tr></table>`;
const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td style="padding:12px 0 26px"><a href="${href}" style="${SANS}display:inline-block;background:${GREEN};color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:24px;font-size:15px">${label}</a></td></tr></table>`;

type Card = [slug: string, image: string, name: string, price: string];
const cards = (items: Card[]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr>${items
    .map(
      ([slug, image, name, price], i) =>
        `<td valign="top" width="50%" style="padding:6px ${i ? "32px" : "6px"} 6px ${i ? "6px" : "32px"}"><a href="${product(slug)}" style="${SANS}display:block;background:#ffffff;border-radius:6px;text-decoration:none;color:#222222;font-size:14px;line-height:1.4"><img src="${img(image)}" alt="${name}" width="100%" style="display:block;width:100%;height:auto;border-radius:6px 6px 0 0"><span style="display:block;padding:10px"><b>${name}</b><br><span style="color:${GREEN}">${price}</span></span></a></td>`,
    )
    .join("")}</tr></table>`;

interface Mail {
  subject: string;
  preheader: string;
  body: string;
  text: string;
}

const MAILS: Record<1 | 2, Mail> = {
  1: {
    subject: "Za Jovanjdan i Savindan: pečat sa vašim prezimenom",
    preheader: "Poručite do 10.1. za Jovanjdan, do 17.1. za Savindan.",
    body: [
      `<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;line-height:1.25;margin:6px 32px 14px;text-align:center;color:#2b2b2b">Slava u januaru?<br><i style="color:${GREEN}">Kolač i žito počinju pečatom.</i></h1>`,
      `<img src="${img("pecat-zito-sa-prezimenom-1")}" alt="Pečat za slavsko žito sa prezimenom" width="640" style="display:block;width:100%;height:auto">`,
      p("Poštovani,", "margin-top:22px"),
      p("hvala vam što ste poručivali od nas ove godine. Pošto se bliže Jovanjdan i Savindan, šaljemo kratak podsetnik na rokove kako bi pečat stigao na vreme."),
      box(`🕯️ <b>Jovanjdan, 20. januar</b>: poručite do <b>10. januara</b><br>🕯️ <b>Savindan, 27. januar</b>: poručite do <b>17. januara</b><br><span style="color:#777777;font-size:13px">Svaki pečat izrađujemo po porudžbini, za 3–5 radnih dana.</span>`),
      p("Najviše se poručuje <b>pečat za slavsko žito sa prezimenom</b>: „Srećna slava“, ime sveca i prezime porodice, Ø 110 mm. Prezime pišemo ćirilicom ili latinicom."),
      cards([
        ["pecat-zito-sa-prezimenom", "pecat-zito-sa-prezimenom-2", "Pečat za žito sa prezimenom", "890 RSD"],
        ["sveti-jovan-pecat-za-slavski-kolac", "sveti-jovan-pecat-za-slavski-kolac-1", "Pečat Svetog Jovana", "690 RSD"],
      ]),
      cards([
        ["sveti-sava-pecat-za-slavski-kolac", "sveti-sava-pecat-za-slavski-kolac-1", "Pečat Svetog Save", "690 RSD"],
        ["slavski-set-sa-svecem", "slavski-set-sa-svecem-1", "Slavski set sa svecem", "1.890 RSD"],
      ]),
      p("Imamo pečate za <b>20 svetaca</b>. Ako vaša slava nije Jovanjdan ili Savindan, sve pečate naći ćete na sajtu.", "margin-top:14px"),
      button(url("/slavski-pecati/"), "Pogledajte slavske pečate"),
      p("Plaćanje pouzećem · dostava po Srbiji · besplatna dostava za modlice i pečate od 3.000 RSD.", "font-size:14px;color:#555555"),
      p("Srdačno,<br>Željko, Lumora"),
    ].join(""),
    text: [
      "Slava u januaru? Kolač i žito počinju pečatom.",
      "Poštovani,",
      "hvala vam što ste poručivali od nas ove godine. Pošto se bliže Jovanjdan i Savindan, šaljemo kratak podsetnik na rokove kako bi pečat stigao na vreme.",
      "Jovanjdan, 20. januar: poručite do 10. januara\nSavindan, 27. januar: poručite do 17. januara\nSvaki pečat izrađujemo po porudžbini, za 3–5 radnih dana.",
      `Pečat za žito sa prezimenom, 890 RSD: ${product("pecat-zito-sa-prezimenom")}`,
      `Pečat Svetog Jovana, 690 RSD: ${product("sveti-jovan-pecat-za-slavski-kolac")}`,
      `Pečat Svetog Save, 690 RSD: ${product("sveti-sava-pecat-za-slavski-kolac")}`,
      `Slavski set sa svecem, 1.890 RSD: ${product("slavski-set-sa-svecem")}`,
      `Imamo pečate za 20 svetaca: ${url("/slavski-pecati/")}`,
      "Plaćanje pouzećem · dostava po Srbiji · besplatna dostava za modlice i pečate od 3.000 RSD.",
      "Srdačno,\nŽeljko, Lumora",
    ].join("\n\n"),
  },
  2: {
    subject: "Savindan je 27. januara: još 5 dana za porudžbinu",
    preheader: "Pečat Svetog Save i pečat za žito sa prezimenom, rok 17.1.",
    body: [
      `<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:28px;line-height:1.25;margin:6px 32px 14px;text-align:center;color:#2b2b2b">Savindan, 27. januar.<br><i style="color:${GREEN}">Rok za porudžbinu je 17. januar.</i></h1>`,
      `<img src="${img("sveti-sava-pecat-za-slavski-kolac-1")}" alt="Pečat Svetog Save" width="640" style="display:block;width:100%;height:auto">`,
      p("Poštovani,", "margin-top:22px"),
      p("ako slavite Savindan, ovo je kratak podsetnik: da bi pečat stigao na vreme, poručite ga najkasnije do <b>nedelje, 17. januara</b>."),
      box("— <b>Pečat Svetog Save</b> (utiskivač i sekač Ø 80 mm) · 690 RSD<br>— <b>Pečat za žito sa prezimenom</b> · 890 RSD<br>— <b>Slavski set sa svecem</b> (pečat i 10 motiva) · 1.890 RSD"),
      button(product("sveti-sava-pecat-za-slavski-kolac"), "Poručite pečat Svetog Save"),
      p("Izrada 3–5 radnih dana · plaćanje pouzećem · dostava po Srbiji.", "font-size:14px;color:#555555"),
      p("Srdačno,<br>Željko, Lumora"),
    ].join(""),
    text: [
      "Savindan, 27. januar. Rok za porudžbinu je 17. januar.",
      "Poštovani,",
      "ako slavite Savindan, ovo je kratak podsetnik: da bi pečat stigao na vreme, poručite ga najkasnije do nedelje, 17. januara.",
      "Pečat Svetog Save (utiskivač i sekač Ø 80 mm) · 690 RSD\nPečat za žito sa prezimenom · 890 RSD\nSlavski set sa svecem (pečat i 10 motiva) · 1.890 RSD",
      `Poručite pečat Svetog Save: ${product("sveti-sava-pecat-za-slavski-kolac")}`,
      "Izrada 3–5 radnih dana · plaćanje pouzećem · dostava po Srbiji.",
      "Srdačno,\nŽeljko, Lumora",
    ].join("\n\n"),
  },
};

export function buildNewsletter(n: 1 | 2, unsubscribeUrl: string): { subject: string; html: string; text: string } {
  const m = MAILS[n];
  const footer = `<div style="${SANS}padding:16px 32px 24px;font-size:12px;line-height:1.5;color:#888888;text-align:center;border-top:1px solid #e2dccf">Ovaj mejl dobijate jer ste pri porudžbini prihvatili obaveštenja od Lumore.<br>Ne želite više mejlove? <a href="${unsubscribeUrl}" style="color:#888888">Odjavite se jednim klikom</a>.<br>Lumora · Užička 9, 12000 Požarevac</div>`;
  const html = `<!doctype html><html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${m.subject}</title></head><body style="margin:0;padding:0;background:#e9e4dc"><div style="display:none;max-height:0;overflow:hidden">${m.preheader}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e9e4dc"><tr><td align="center" style="padding:20px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#f7f3ec;border-radius:8px;text-align:left"><tr><td><div style="${SANS}padding:26px 32px 10px;text-align:center;font-size:12px;letter-spacing:.25em;color:${GREEN}">LUMORA</div>${m.body}${footer}</td></tr></table></td></tr></table></body></html>`;
  return { subject: m.subject, html, text: `${m.text}\n\nNe želite više mejlove? Odjavite se: ${unsubscribeUrl}\nLumora · Užička 9, 12000 Požarevac` };
}
