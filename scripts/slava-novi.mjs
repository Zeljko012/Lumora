// Slavski proizvodi iz zadatka od 14.12.2026: setovi, utiskivači sa svecem i pečati sa prezimenom.
// Koristi ga gen-modlice.mjs. Ključne reči potiču iz istraživanja (Perplexity, 14.12.2026).
// Ne pisati "bezbedno za hranu" bez sertifikata i ne obećavati rok kraći od 3–5 (pred praznike 5–7) radnih dana.
import fs from "node:fs";
import path from "node:path";

const ADDED = "2026-12-14";
const FREE_UNTIL = "2027-01-12T23:59:59+01:00";
const SURNAME_EXTRA = 400;
const SAINT_PRICE = 690;
const STAMP_PRICE = 890;

// [folder, ključ slug-a, ime (naslov), lik u genitivu, slava, datum, šta se vidi na utiskivaču]
const SAINTS = [
  [16, "sveti-nikola", "Sveti Nikola", "Svetog Nikole", "Nikoljdan", "19. decembar", "Sveti Nikola u arhijerejskoj odeždi, sa jevanđeljem u ruci"],
  [17, "sveti-jovan", "Sveti Jovan", "Svetog Jovana", "Jovanjdan", "20. januar", "Sveti Jovan Krstitelj sa krstom i svitkom"],
  [18, "sveti-djordje", "Sveti Đorđe", "Svetog Đorđa", "Đurđevdan", "6. maj", "Sveti Đorđe sa kopljem i štitom"],
  [19, "sveti-arhangel-mihailo", "Sveti arhanđel Mihailo", "Svetog arhanđela Mihaila", "Aranđelovdan", "21. novembar", "arhanđel Mihailo sa raširenim krilima i mačem"],
  [20, "sveti-dimitrije", "Sveti Dimitrije", "Svetog Dimitrija", "Mitrovdan", "8. novembar", "Sveti Dimitrije u vojničkoj odeći, sa kopljem i krstom"],
  [21, "sveta-petka", "Sveta Petka", "Svete Petke", "Petkovdan", "27. oktobar", "Sveta Petka sa krstom u ruci"],
  [22, "sveti-sava", "Sveti Sava", "Svetog Save", "Savindan", "27. januar", "Sveti Sava u arhijerejskoj odeždi, sa knjigom"],
  [23, "sveti-ilija", "Sveti Ilija", "Svetog Ilije", "Ilindan", "2. avgust", "Sveti Ilija sa razvijenim svitkom"],
  [24, "sveti-luka", "Sveti Luka", "Svetog Luke", "Lučindan", "31. oktobar", "Sveti Luka koji piše u knjizi"],
  [25, "sveti-stefan", "Sveti Stefan", "Svetog Stefana", "Stevanjdan", "9. januar", "Sveti Stefan sa kadionicom"],
  [26, "sveti-pantelejmon", "Sveti Pantelejmon", "Svetog Pantelejmona", "Pantelijevdan", "9. avgust", "Sveti Pantelejmon sa kašičicom i kutijicom za lekove"],
  [27, "sveti-vraci-kozma-i-damjan", "Sveti Vrači Kozma i Damjan", "Svetih Vrača Kozme i Damjana", "Vračevi", "14. novembar", "Sveti Kozma i Damjan, jedan pored drugog"],
  [28, "sveti-toma", "Sveti Toma", "Svetog Tome", "Tomindan", "19. oktobar", "Sveti apostol Toma sa svitkom"],
  [29, "sveti-trifun", "Sveti Trifun", "Svetog Trifuna", "Trifundan", "14. februar", "Sveti Trifun sa krstom i lozom sa grožđem"],
  [30, "sveti-ignjatije", "Sveti Ignjatije Bogonosac", "Svetog Ignjatija Bogonosca", "Ignjatijevdan", "2. januar", "Sveti Ignjatije u arhijerejskoj odeždi, sa krstom i svitkom"],
  [31, "sveti-simeon", "Sveti Simeon Mirotočivi", "Svetog Simeona Mirotočivog", "Simeundan", "26. februar", "Sveti Simeon u monaškoj odeći, sa svitkom"],
  [32, "sveti-vasilije-ostroski", "Sveti Vasilije Ostroški", "Svetog Vasilija Ostroškog", "Vasilijevdan", "12. maj", "Sveti Vasilije Ostroški u arhijerejskoj odeždi, sa knjigom"],
  [33, "sveti-knez-lazar", "Sveti knez Lazar", "Svetog kneza Lazara", "Vidovdan", "28. jun", "knez Lazar sa krunom i krstom"],
  [34, "sveti-apostol-andrej", "Sveti apostol Andrej", "Svetog apostola Andreja", "Andrijevdan", "13. decembar", "Sveti Andrej pred krstom u obliku slova X, sa svitkom"],
  [35, "presveta-bogorodica", "Presveta Bogorodica", "Presvete Bogorodice", "Mala Gospojina", "21. septembar", "Presveta Bogorodica sa malim Hristom u naručju"],
];

// Pečati sa prezimenom (18.12.2026): po jedan proizvod za kolač i za žito, svetac se bira pri poručivanju.
// photos = folderi "Slavski model N" čije fotografije idu u galeriju (prva je glavna; njen crtež je poslednja slika)
const STAMPS = [
  { slug: "pecat-kolac-sa-prezimenom", kind: "kolac", photos: [36, 37, 38, 39] },
  { slug: "pecat-zito-sa-prezimenom", kind: "zito", photos: [40, 41, 42] },
];
// stari pojedinačni pečati (preusmereni u vercel.json): slug ostaje među modlicama zbog korpi napravljenih pre promene
export const RETIRED = [
  ...["sveti-nikola", "sveti-sava", "jovanjdan", "ic-xc-nika"].map((x) => `pecat-sa-prezimenom-kolac-${x}`),
  ...["sveti-nikola", "sveti-sava", "jovanjdan"].map((x) => `pecat-sa-prezimenom-zito-${x}`),
];

const M = {
  krst: ["pravoslavni-krst-modla-za-slavski-kolac", "Pravoslavni krst I"],
  golub: ["golub-modla-za-slavski-kolac", "Golub sa grančicom"],
  bure: ["burence-modla-za-slavski-kolac", "Burence"],
  klas: ["klas-modla-za-slavski-kolac", "Klas"],
  snop: ["snop-psenice-modla-za-slavski-kolac", "Snop pšenice"],
  zir: ["zir-modla-za-slavski-kolac", "Žir"],
  pupoljci: ["krst-sa-pupoljcima-modla-za-slavski-kolac", "Krst sa pupoljcima"],
  pletenica: ["pletenica-bordura-modla-za-slavski-kolac", "Pletenica (bordura)"],
  plocica: ["plocica-srecna-slava-pecat-za-slavski-kolac", "Pločica „Srećna slava“"],
  knjiga: ["otvorena-knjiga-sa-krstom-modla-za-slavski-kolac", "Otvorena knjiga sa krstom"],
  list: ["list-modla-za-slavski-kolac", "List"],
  pklas: ["psenicni-klas-modla-za-slavski-kolac", "Pšenični klas"],
  hrast: ["hrastov-list-modla-za-slavski-kolac", "Hrastov list"],
  grozdje: ["grozdje-modla-za-slavski-kolac", "Grožđe"],
  krst2: ["pravoslavni-krst-2-modla-za-slavski-kolac", "Pravoslavni krst II"],
};
const TEN = ["krst", "golub", "klas", "snop", "grozdje", "bure", "pletenica", "hrast", "zir", "list"];

const SETS = [
  {
    n: 1, slug: "slavski-set-prva-slava", name: "Prva slava – poklon set", price: 990, items: ["krst", "snop", "golub", "plocica", "knjiga"],
    title: "Prva slava poklon set – modle za slavski kolač", kw: "poklon za prvu slavu",
    desc: "Poklon za prvu slavu: 5 modli za slavski kolač sa krstom, golubom, snopom, knjigom i pločicom „Srećna slava“.",
    pitch: "Sve što mladom paru treba za prvi slavski kolač: krst za sredinu, golub i snop pšenice oko njega, otvorena knjiga i pločica sa natpisom „Срећна слава“. Jedan poklon koji se koristi svake godine.",
    who: "Za mladence, novu kuću ili domaćina koji prvi put slavi sam.",
  },
  {
    n: 2, slug: "slavski-set-krst-i-golub", name: "Krst i golub set", price: 790, items: ["krst", "pupoljci", "golub", "pletenica"],
    title: "Krst i golub – set modli za slavski kolač", kw: "modle za slavski kolač set",
    desc: "Set od 4 modle za slavski kolač: dva krsta, golub sa grančicom i pletenica za ivicu. Bele 3D štampane.",
    pitch: "Četiri motiva koja pokrivaju ceo kolač: pravoslavni krst ili krst sa pupoljcima za sredinu, golub za mir u kući i pletenica koja se ređa po ivici.",
    who: "Za domaćicu koja želi uredan, klasičan slavski kolač bez puno sitnih ukrasa.",
  },
  {
    n: 3, slug: "slavski-set-zito-i-beric", name: "Žito i berić set", price: 890, items: ["snop", "klas", "pklas", "grozdje", "bure"],
    title: "Žito i berić – set slavskih modli", kw: "slavske modle set",
    desc: "5 slavskih modli sa motivima roda: snop pšenice, dva klasa, grožđe i burence. Bele 3D štampane.",
    pitch: "Pšenica, grožđe i burence vina: motivi koji na slavskom kolaču stoje za rodnu godinu i punu kuću. Lepo se slažu u venac oko krsta.",
    who: "Za one koji kolač ukrašavaju motivima žita i vinograda.",
  },
  {
    n: 4, slug: "slavski-set-hrast-badnji-dan", name: "Hrast i Badnji dan set", price: 890, items: ["hrast", "zir", "list", "krst", "pletenica"],
    title: "Hrast i Badnji dan – set slavskih modli", kw: "modle za badnjak i božićni kolač",
    desc: "5 modli sa motivima hrasta: hrastov list, žir, list, pravoslavni krst i pletenica. Za slavu i Badnji dan.",
    pitch: "Hrastov list, žir i list podsećaju na badnjak, a uz krst i pletenicu dobija se komplet za slavski i božićni kolač.",
    who: "Za Badnji dan, Božić i zimske slave.",
  },
  {
    n: 5, slug: "veliki-slavski-set", name: "Veliki slavski set", price: 1990, items: ["krst", "krst2", "golub", "bure", "klas", "snop", "zir", "pupoljci", "pletenica", "plocica", "knjiga", "list", "pklas", "hrast", "grozdje"],
    title: "Veliki slavski set – 15 modli za slavski kolač", kw: "komplet modli za slavski kolač",
    desc: "Kompletan set: svih 15 Lumora modli za slavski kolač, od krsta i goluba do pločice „Srećna slava“.",
    pitch: "Svih 15 slavskih motiva u jednom paketu: oba krsta, golub, klasje, grožđe, burence, hrast, knjiga, pletenica i pločica „Срећна слава“. Svake slave možeš da složiš drugačiji kolač.",
    who: "Za domaćice koje same mese i ukrašavaju i za one koje kolače rade i za druge.",
  },
  {
    n: 6, slug: "slavski-set-osnovni", name: "Slavski set, 10 motiva", price: 1490, items: TEN, surname: true,
    title: "Set modli za slavski kolač – 10 motiva", kw: "set modli za slavski kolač",
    desc: "Set od 10 modli za slavski kolač: krst, golub, klas, snop, grožđe, burence, pletenica, hrast, žir i list.",
    pitch: "Deset motiva od kojih se slaže ceo slavski kolač: krst u sredini, pletenica po ivici, a između golub, klasje, grožđe, burence i hrast.",
    who: "Za svaku slavu: motivi su zajednički, bez lika sveca.",
  },
  {
    n: 7, slug: "slavski-set-sa-svecem", name: "Slavski set sa svecem", price: 1890, items: TEN, surname: true, saint: true,
    title: "Slavski set sa svecem – pečat i 10 modli", kw: "set za slavski kolač sa svecem",
    desc: "Pečat sa likom vašeg sveca (20 slava), okrugli sekač i 10 modli za slavski kolač. Bele 3D štampane.",
    pitch: "Izaberi svog sveca: dobijaš utiskivač sa njegovim likom, okrugli sekač Ø 80 mm i deset motiva za ostatak kolača. Jedan set i kolač je gotov od sredine do ivice.",
    who: "Za porodicu koja želi svog sveca na kolaču.",
  },
];

const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const rsd = (n) => `${n.toLocaleString("sr-RS")} RSD`;
const TIMING = "Izrada i slanje traju 3–5 radnih dana, a pred praznike 5–7";
const USE_STAMP = "Testo razvaljaj, sekačem Ø 80 mm izreži krug, ostavi sekač u testu, ubaci utiskivač i pritisni. Utiskivač pre toga lagano pospi brašnom.";

/** Vraća nove proizvode redom: setovi, sveci, pečati sa prezimenom. */
export function slavaNovi({ colors, careShort, careFaq, priceOf }) {
  const colorFaq = { q: "Mogu li da izaberem boju?", a: "Ne, sve Lumora modlice i pečati rade se u beloj boji." };
  const base = (p) => ({
    category: "modlice",
    compareAt: null,
    colors,
    collection: "modlice",
    theme: "slava",
    author: "",
    featured: false,
    bestseller: false,
    addedAt: ADDED,
    sourceHandle: "",
    ...p,
  });
  const checkSeo = (title, desc) => {
    if (title.length > 51) throw new Error(`naslov predug (${title.length}): ${title}`);
    if (desc.length > 158) throw new Error(`opis predug (${desc.length}): ${desc}`);
  };

  const saints = SAINTS.map(([, key, name, gen, slava, date, look]) => {
    const full = `${name} – pečat za slavski kolač`;
    let title = `Pečat za slavski kolač – ${name}`;
    if (title.length > 51) title = `Slavski pečat – ${name}`;
    let desc = `Pečat za slavski kolač sa likom ${gen} i sekač Ø 80 mm. ${slava}, ${date}. ${rsd(SAINT_PRICE)}, pouzeće, dostava po Srbiji.`;
    if (desc.length > 158) desc = `Pečat za slavski kolač sa likom ${gen} i sekač Ø 80 mm. ${rsd(SAINT_PRICE)}, dostava po Srbiji.`;
    checkSeo(title, desc);
    const slug = `${key}-pecat-za-slavski-kolac`;
    return base({
      slug,
      name: full,
      price: SAINT_PRICE,
      lead: `Utiskivač sa likom ${gen} i okrugli sekač Ø 80 mm za slavski kolač i medenjake. Slava: ${date}. 2 dela, bela PLA plastika, štampa po porudžbini.`,
      forWhom: `Za domaćinstva koja slave ${slava === "Vračevi" ? "Svete Vrače" : slava}. Lep poklon domaćinu i za prvu slavu mladog para.`,
      dimension: "Utiskivač i sekač, Ø 80 mm (2 dela)",
      pieces: 2,
      images: [
        { src: `/images/products/${slug}/1.webp`, alt: `Pečat za slavski kolač sa likom ${gen}, sa sekačem i utisnutim kolačićem, Lumora` },
        { src: `/images/products/${slug}/2.webp`, alt: `${name}: crtež motiva kako izgleda otisak na testu` },
      ],
      seoTitle: `${title} | Lumora`,
      seoDescription: desc,
      keywords: [`pečat za slavski kolač ${name}`, `modla ${name}`, `${slava} slavski kolač`, `pečat sa likom ${gen}`, "utiskivač za slavski kolač", "modle za slavski kolač", "poklon za slavu"],
      copy: {
        title,
        body: [
          `Na utiskivaču je ${look}. Sekačem se iz testa izreže krug od 8 cm, a utiskivačem se u njega utisne lik. Tako dobijaš medaljon za sredinu slavskog kolača ili medenjake za goste.`,
          `${slava === "Vračevi" ? "Sveti Vrači se slave" : `${slava} se slavi`} ${date}. ${TIMING}, pa poruči bar 10 dana pre slave. Traži se i kao modla za slavski kolač sa likom sveca ili slavski pečat.`,
          `${USE_STAMP} ${careShort}`,
        ],
        faq: [
          { q: "Koliko je veliki pečat?", a: "Prečnika je 8 cm (Ø 80 mm), isto kao okrugli sekač koji ide uz njega." },
          { q: "Kako se koristi za slavski kolač?", a: USE_STAMP },
          careFaq,
          colorFaq,
        ],
      },
    });
  });

  const saintNames = SAINTS.map((s) => s[2]);
  const stamps = STAMPS.map(({ slug, kind, photos }) => {
    const kolac = kind === "kolac";
    const name = kolac ? "Pečat za slavski kolač sa prezimenom" : "Pečat za žito sa prezimenom (Ø 110 mm)";
    const title = kolac ? "Pečat za slavski kolač sa prezimenom i svecem" : "Pečat za slavsko žito sa prezimenom i svecem";
    const desc = kolac
      ? `Personalizovani pečat za slavski kolač: vaš svetac ili IC XC NIKA i prezime, sa sekačem Ø 80 mm. ${rsd(STAMP_PRICE)}, dostava po Srbiji.`
      : `Personalizovani pečat za slavsko žito: „Srećna slava“, vaš svetac i prezime. Ø 110 mm, sa drškom. ${rsd(STAMP_PRICE)}, dostava po Srbiji.`;
    checkSeo(title, desc);
    const values = kolac ? [...saintNames, "IC XC NIKA"] : saintNames;
    const use = kolac
      ? USE_STAMP
      : "Žito poravnaj i pospi šećerom u prahu, pa pečat lagano spusti i podigni ravno naviše.";
    const list = `${saintNames.join(", ")}${kolac ? " ili natpis IC XC NIKA" : ""}`;
    return base({
      slug,
      name,
      price: STAMP_PRICE,
      lead: kolac
        ? "Pečat za slavski kolač sa krstom, imenom vašeg sveca (ili IC XC NIKA) i prezimenom porodice. Ø 80 mm, sa okruglim sekačem."
        : "Pečat za slavsko žito sa natpisom „Srećna slava“, imenom vašeg sveca i prezimenom porodice. Ø 110 mm, sa drškom.",
      forWhom: "Za porodicu koja želi svoje ime na slavskoj trpezi i kao ličan poklon domaćinu za slavu.",
      dimension: kolac ? "Utiskivač i sekač, Ø 80 mm (2 dela)" : "Pečat Ø 110 mm sa drškom",
      pieces: 2,
      choice: { label: "Svetac / slava", values, other: "Drugi svetac" },
      surname: { required: true, extra: 0, ...(kolac ? {} : { familyMax: 8 }) },
      imageNote: `Na slikama su primeri (prezime Jovanović); pečat izrađujemo sa vašim svecem i prezimenom.${kolac ? "" : " Kod prezimena dužih od 8 slova na pečatu piše samo prezime (bez reči „Porodica“), da bi slova bila krupnija i otisak jasniji."}`,
      images: [
        ...photos.map((_, i) => ({
          src: `/images/products/${slug}/${i + 1}.webp`,
          alt: `${name}: primer ${i + 1} sa prezimenom Jovanović na slavskoj trpezi, Lumora`,
        })),
        { src: `/images/products/${slug}/${photos.length + 1}.webp`, alt: `${name}: izgled natpisa (primer)` },
      ],
      seoTitle: `${title} | Lumora`,
      seoDescription: desc,
      keywords: [
        kolac ? "pečat za slavski kolač sa prezimenom" : "pečat za slavsko žito sa prezimenom",
        "pečat Sveti Nikola",
        "pečat Sveti Jovan",
        "pečat Sveti Stefan",
        "pečat Sveti Đorđe",
        ...(kolac ? ["pečat IC XC NI KA"] : []),
        "personalizovani slavski pečat",
        "poklon za slavu",
      ],
      copy: {
        title,
        body: [
          kolac
            ? "Na kolaču ostaje krst, ime sveca i vaše prezime, u krugu od 8 cm sa nizom tačkica po ivici. Uz utiskivač dolazi okrugli sekač iste mere."
            : "Na žitu ostaje natpis „Срећна слава“, krst sa dva klasa, ime sveca i „Породица“ sa vašim prezimenom, u krugu od 11 cm.",
          `Svetac po izboru: ${list}. Ako je tvoja slava neka druga, izaberi „Drugi svetac“ i upiši natpis. Prezime upiši onako kako želiš da piše, ćirilicom ili latinicom, do 16 slova.`,
          `Svaki pečat se crta posebno za tvoju porudžbinu. ${TIMING}, pa poruči bar 10 dana pre slave.`,
          `${use} ${careShort}`,
        ],
        faq: [
          { q: "Mogu li da dobijem pečat sa svojim svecem?", a: "Da. Na spisku je 20 svetaca, a ako vašeg nema, izaberite „Drugi svetac“ i upišite ime (do 20 slova)." },
          { q: "Ćirilica ili latinica?", a: "Kako upišete prezime, tako će pisati na pečatu. Može i jedno i drugo pismo." },
          { q: "Koliko slova može prezime?", a: "Do 16 znakova: slova, razmak i crtica (za dva prezimena)." },
          { q: "Kako se koristi?", a: use },
          careFaq,
        ],
      },
    });
  });

  const sets = SETS.map((s) => {
    const items = [
      ...(s.saint ? [{ slug: "", name: "Svetac po izboru (utiskivač i sekač Ø 80 mm)", price: SAINT_PRICE }] : []),
      ...s.items.map((k) => ({ slug: M[k][0], name: M[k][1], price: priceOf(M[k][0]) })),
    ];
    const separately = items.reduce((sum, i) => sum + i.price, 0);
    if (separately <= s.price) throw new Error(`set ${s.n} nije jeftiniji od pojedinačne kupovine`);
    const count = s.items.length;
    const countText = `${count} ${count % 10 >= 2 && count % 10 <= 4 && (count < 12 || count > 14) ? "modle" : "modli"}`;
    let desc = `${s.desc} ${rsd(s.price)}.`;
    checkSeo(s.title, desc);
    return base({
      slug: s.slug,
      name: s.name,
      price: s.price,
      compareAt: separately,
      lead: `${s.pitch}`,
      forWhom: s.who,
      dimension: s.saint ? `${countText}, pečat sa svecem i sekač Ø 80 mm` : `${countText} sa pečatom, 6,5–8 cm`,
      pieces: s.saint ? count + 1 : count,
      setItems: items,
      ...(s.surname ? { surname: { required: false, extra: SURNAME_EXTRA, freeUntil: FREE_UNTIL } } : {}),
      ...(s.saint
        ? { choice: { label: "Svetac", values: saintNames }, imageNote: "Na slici je Sveti Nikola; dobijaš sveca koga izabereš." }
        : {}),
      images: [{ src: `/images/products/${s.slug}/1.webp`, alt: `${s.name}: bele 3D štampane modle za slavski kolač na drvenom stolu, Lumora` }],
      seoTitle: `${s.title} | Lumora`,
      seoDescription: desc,
      keywords: [s.kw, "modle za slavski kolač", "pečat za slavski kolač", "slavski sekači", "poklon za slavu"],
      copy: {
        title: s.title,
        body: [
          `${s.name} sadrži: ${[...(s.saint ? ["utiskivač sa likom izabranog sveca i okrugli sekač"] : []), ...s.items.map((k) => M[k][1])].join(", ")}.`,
          `Pojedinačno ovi komadi koštaju ${rsd(separately)}, a u setu ${rsd(s.price)}. Sekačem se izreže oblik, pečatom se utisnu detalji, a ukras ide na slavski kolač pre pečenja.`,
          `${TIMING}, pa poruči bar 10 dana pre slave. ${careShort}`,
        ],
        faq: [
          { q: "Šta je sve u setu?", a: `${s.saint ? "Utiskivač sa likom sveca po izboru, okrugli sekač Ø 80 mm i " : ""}${s.items.map((k) => M[k][1]).join(", ")}.` },
          ...(s.saint ? [{ q: "Koje svece mogu da izaberem?", a: `Ponuđeno ih je ${saintNames.length}: ${saintNames.join(", ")}.` }] : []),
          ...(s.surname ? [{ q: "Šta je pečat sa prezimenom uz set?", a: "Dodatni pečat za slavski kolač sa prezimenom vaše porodice. Upiši prezime (do 16 slova) pri poručivanju; polje nije obavezno." }] : []),
          careFaq,
          colorFaq,
        ],
      },
    });
  });

  return [...sets, ...saints, ...stamps];
}

/** Slike za nove proizvode (kvadratne fotografije → 4:5, set 16:9 → 4:5 sa mekom pozadinom). */
export async function slavaNoveSlike(sharp, src, out) {
  const dirOf = (prefix) => {
    const d = fs.readdirSync(src).find((x) => x.startsWith(prefix) && fs.statSync(path.join(src, x)).isDirectory());
    if (!d) throw new Error("nema foldera: " + prefix);
    return path.join(src, d);
  };
  const save = async (buf, dir, n) => {
    await sharp(buf).resize(800, 1000).webp({ quality: 70 }).toFile(path.join(dir, `${n}.webp`));
    await sharp(buf).resize(1100, 1375).webp({ quality: 68 }).toFile(path.join(dir, `${n}-lg.webp`));
  };
  const corner = async (file) => {
    const { data } = await sharp(file).extract({ left: 2, top: 2, width: 1, height: 1 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return { r: data[0], g: data[1], b: data[2] };
  };
  const single = async (folder, slug) => {
    const dir = path.join(out, slug);
    fs.mkdirSync(dir, { recursive: true });
    const d = dirOf(`Slavski model ${folder} - `);
    const photo = path.join(d, "Slika - pozadina.jpeg");
    // ceo kadar (utiskivač, sekač, kolačić); platno se gore i dole produži ogledalom
    const sq = await sharp(photo).resize(1100, 1100).toBuffer();
    const main = await sharp(sq).extend({ top: 165, bottom: 110, extendWith: "mirror" }).toBuffer();
    await save(main, dir, 1);
    const drawing = path.join(d, "Slika.jpeg");
    const second = await sharp(drawing).resize(1100, 1375, { fit: "contain", background: await corner(drawing) }).toBuffer();
    await save(second, dir, 2);
  };
  for (const [n, key] of SAINTS) await single(n, `${key}-pecat-za-slavski-kolac`);
  for (const { slug, photos } of STAMPS) {
    const dir = path.join(out, slug);
    fs.mkdirSync(dir, { recursive: true });
    for (const [i, folder] of photos.entries()) {
      const photo = path.join(dirOf(`Slavski model ${folder} - `), "Slika - pozadina.jpeg");
      const m = await sharp(photo).metadata();
      const main = await sharp(photo)
        .extract({ left: Math.round(m.width * 0.07), top: 0, width: Math.round(m.height * 0.8), height: m.height })
        .resize(1100, 1375)
        .toBuffer();
      await save(main, dir, i + 1);
    }
    const drawing = path.join(dirOf(`Slavski model ${photos[0]} - `), "Slika.jpeg");
    const last = await sharp(drawing).resize(1100, 1375, { fit: "contain", background: await corner(drawing) }).toBuffer();
    await save(last, dir, photos.length + 1);
  }

  for (const s of SETS) {
    const dir = path.join(out, s.slug);
    fs.mkdirSync(dir, { recursive: true });
    const photo = path.join(dirOf(`Slavski set ${s.n} - `), "Slika - set.jpeg");
    const m = await sharp(photo).metadata();
    // deo slike sa modlama, preko cele širine; gornja i donja ivica se stapaju sa zamućenom pozadinom
    const crop = await sharp(photo)
      .extract({ left: Math.round(m.width * 0.18), top: 0, width: Math.round(m.width * 0.66), height: m.height })
      .resize({ width: 1100 })
      .toBuffer();
    const h = (await sharp(crop).metadata()).height;
    const mask = Buffer.from(
      `<svg width="1100" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.1" stop-color="#fff"/><stop offset="0.9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
    );
    const soft = await sharp(crop).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
    const bg = await sharp(photo).resize(1100, 1375, { fit: "cover" }).blur(30).toBuffer();
    const main = await sharp(bg).composite([{ input: soft, gravity: "centre" }]).jpeg({ quality: 92 }).toBuffer();
    await sharp(main).resize(800, 1000).webp({ quality: 72 }).toFile(path.join(dir, "1.webp"));
    // uvećani prikaz je cela originalna fotografija
    await sharp(photo).resize({ width: 1600 }).webp({ quality: 68 }).toFile(path.join(dir, "1-lg.webp"));
  }
}
