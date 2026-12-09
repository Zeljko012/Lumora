/**
 * Pravi src/data/modlice.json (33 modlice za kolače) i slike u public/images/products/<slug>/ iz foldera
 *   C:\Users\Zeljko\Desktop\Lumora\Lumora sekaci\Model N\  (Info.txt + "Slika - pozadina.*")
 * Pokretanje:  node scripts/gen-modlice.mjs   (pa:  node scripts/sync-novo.mjs  za katalog Lumora Admin aplikacije)
 * Tekstovi su prvi nacrt (šablon po temi) — mogu se menjati direktno u modlice.json, ili ovde pa ponovo pokrenuti.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.env.MODLICE_SRC || "C:/Users/Zeljko/Desktop/Lumora/Lumora sekaci";
const SKIP_IMAGES = process.argv.includes("--no-images");

const COLORS = ["white"];

/** [n, slug, naziv, tema, komada, cena, "šta je", "za koga/povod", opcije] */
const SPEC = [
  [1, "mickey-mouse-set-modlica", "Mickey Mouse set modlica", "crtani", 4, 1700, "likovi i detalji iz omiljenog crtaća", "dečje rođendane i žurke u stilu Mickeyja", { stamp: true }],
  [2, "masna-modlica-sa-pecatom", "Mašna modlica sa pečatom", "oblici", 1, 700, "mašna od oko 8 cm, sa pečatom za utiskivanje", "krštenja, bebi žurke, devojačke večeri i poklon-kolačiće", { stamp: true }],
  [3, "mini-cvetici-set-modlica", "Mini cvetići set modlica", "cvece", 15, 1800, "15 sitnih cvetnih oblika", "mini kolačiće, ukrašavanje torte i proletnje poklon-kutije"],
  [4, "set-okruglih-modlica", "Set okruglih modlica", "oblici", 5, 900, "pet krugova u veličinama od oko 5 do 10 cm", "svakodnevno pečenje, kolače, kekse i oblikovanje testa po meri"],
  [5, "veliki-bozicni-set-modlica", "Veliki božićni set modlica", "bozic", 8, 2900, "osam božićnih motiva", "praznično pečenje, medenjake i poklon-kutije za Božić i Novu godinu"],
  [6, "pokemon-set-modlica", "Pokémon set modlica", "crtani", 5, 2100, "likovi iz Pokémon sveta, sekači sa pečatom", "dečje rođendane i ljubitelje Pokémona", { stamp: true }],
  [7, "bluey-set-modlica", "Bluey set modlica", "crtani", 3, 2200, "tri Bluey motiva, svaki sa sekačem i pečatom", "rođendane male dece koja obožavaju Bluey", { stamp: true, label: "Set od 3 dizajna (sekač i pečat za svaki)" }],
  [8, "farma-set-modlica", "Farma set modlica", "farma", 12, 2700, "životinje sa farme, štala i ograda", "dečje rođendane na temu farme i pečenje sa najmlađima"],
  [9, "harry-potter-set-modlica", "Harry Potter set modlica", "crtani", 4, 1900, "motivi iz čarobnog sveta Harry Pottera", "rođendane, tematske žurke i ljubitelje serijala"],
  [10, "spongebob-set-modlica", "SpongeBob set modlica", "crtani", 5, 2100, "likovi iz crtaća SpongeBob SquarePants", "dečje rođendane i veselu kuhinju"],
  [11, "zivotinje-sa-farme-set-modlica", "Životinje sa farme set modlica", "farma", 7, 2600, "sedam životinja sa farme", "dečje rođendane, igru sa plastelinom i keramičkom glinom"],
  [12, "cvece-set-modlica-sa-pecatom", "Cveće set modlica sa pečatom", "cvece", 4, 1800, "četiri cveta, svaki sa sekačem i pečatom", "proleće, Dan žena, bebi žurke i rođendane", { stamp: true, label: "Set od 4 cveta (sekač i pečat za svaki)" }],
  [13, "pikachu-set-modlica", "Pikachu set modlica", "crtani", 4, 1500, "Pikachu i još tri Pokémon lika", "male ljubitelje Pokémona i dečje rođendane"],
  [14, "cvetne-modlice-sa-pecatom", "Cvetne modlice sa pečatom", "cvece", 12, 3200, "dvanaest cvetnih dizajna, svaki sa sekačem i pečatom", "proleće, venčanja, krštenja i ukrašavanje torti", { stamp: true, label: "Set od 12 cvetnih dizajna (sekač i pečat za svaki)" }],
  [15, "spider-man-set-modlica", "Spider-Man set modlica", "crtani", 5, 1800, "Spider-Man motivi, sekači sa pečatom", "rođendane malih superheroja", { stamp: true }],
  [16, "paw-patrol-set-modlica", "Paw Patrol set modlica", "crtani", 7, 3100, "sedam motiva iz crtaća Paw Patrol", "rođendane dece koja vole psiće spasioce"],
  [17, "bozicne-modlice-set", "Božićne modlice set", "bozic", 5, 1900, "pet božićnih motiva sa pečatima", "praznično pečenje sa decom", { stamp: true }],
  [18, "bozicna-modlica-sa-pecatom", "Božićna modlica sa pečatom", "bozic", 1, 600, "jedan božićni motiv sa sekačem i pečatom", "poklon-kolačiće i prve pokušaje sa modlicama", { stamp: true }],
  [19, "bozicna-kolekcija-modlica-i-pecata", "Božićna kolekcija modlica i pečata", "bozic", 5, 2100, "pet božićnih motiva sa pečatima", "praznične keksiće i poklone za komšije i kolege", { stamp: true }],
  [20, "bozicni-set-modlica-navidad", "Božićni set modlica Navidad", "bozic", 8, 2600, "osam božićnih motiva", "novogodišnje pečenje, medenjake i poklon-kutije"],
  [21, "harry-potter-mega-set-modlica", "Harry Potter mega set modlica", "crtani", 10, 3500, "deset motiva iz sveta Harry Pottera", "rođendane, tematske žurke i prave fanove"],
  [22, "velika-bozicna-kolekcija-modlica", "Velika božićna kolekcija modlica", "bozic", 13, 3600, "trinaest božićnih motiva sa pečatima", "velika praznična pečenja i darivanje kutija sa kolačićima", { stamp: true }],
  [23, "super-mario-set-modlica", "Super Mario set modlica", "crtani", 5, 1900, "Mario i prijatelji iz igrice", "rođendane gejmera i porodične žurke"],
  [24, "bozicne-modlice-set-od-10", "Božićne modlice set od 10", "bozic", 10, 2300, "deset božićnih motiva", "praznično pečenje za celu porodicu"],
  [25, "huntrix-set-modlica", "Huntrix set modlica", "crtani", 4, 1700, "Huntrix motivi iz crtanog hita KPop Demon Hunters", "rođendane i žurke ljubitelja K-popa"],
  [26, "merry-christmas-modlica-sa-pecatom", "Merry Christmas modlica sa pečatom", "bozic", 1, 800, "kolačić sa natpisom Merry Christmas, sekač i pečat", "praznične poklone i čestitke koje se jedu", { stamp: true }],
  [27, "minecraft-set-modlica", "Minecraft set modlica", "crtani", 5, 1500, "motivi iz igre Minecraft", "rođendane gejmera i tematske žurke"],
  [28, "patuljak-modlica", "Patuljak modlica", "bozic", 1, 600, "veseli patuljak (gnome)", "novogodišnje i zimske kolačiće"],
  [29, "grinch-set-modlica", "Grinch set modlica", "bozic", 8, 3000, "osam motiva sa Grinčovim likovima", "novogodišnje žurke i ljubitelje Grinča"],
  [30, "bulls-eye-set-modlica", "Bull's Eye set modlica", "crtani", 2, 900, "dva motiva Bull's Eye", "dečje rođendane i ljubitelje crtaća"],
  [31, "pahuljica-modlica-sa-pecatom", "Pahuljica modlica sa pečatom", "bozic", 1, 800, "pahuljica sa sekačem i pečatom", "zimske kolačiće i ukrašavanje novogodišnjih poklona", { stamp: true }],
  [32, "tradicionalne-bozicne-modlice", "Tradicionalne božićne modlice", "bozic", 7, 2400, "sedam tradicionalnih božićnih motiva", "klasično božićno pečenje i medenjake"],
  [33, "minecraft-modlica", "Minecraft modlica", "crtani", 1, 700, "jedan motiv iz igre Minecraft", "mlade gejmere i tematske rođendane"],
];

const THEME_USE = {
  crtani: "Kad dete vidi svog omiljenog lika na tanjiru, pečenje postaje deo rođendana: testo se izreže u oblik, a detalji se dopune glazurom ili bojom po želji. Odlično za kolače koje deca rado ukrašavaju sama.",
  bozic: "Praznično pečenje dobija jasan oblik: testo se izreže modlicom, ispeče i ukrasi, a gotovi kolačići se slažu u kutije za poklon. Ista modlica može da se koristi svake godine.",
  cvece: "Cvetni oblici dobro stoje na kolačićima za proleće, krštenja, venčanja i rođendane. Mogu da se ukrase tankom glazurom ili ostave jednostavni, jer oblik sam nosi izgled.",
  farma: "Životinje i motivi sa farme su siguran izbor za dečje rođendane i zajedničko pečenje: oblici su jasni i lako se prepoznaju, pa i najmlađi znaju šta prave.",
  oblici: "Osnovni oblici su modlice za svaki dan: rade sa testom za kekse i kolače, ali i sa plastelinom i keramičkom glinom, pa dobro idu i u radionicu s decom.",
};
const THEME_LABEL = { crtani: "Crtani junaci i igre", bozic: "Božić i praznici", cvece: "Cveće i proleće", farma: "Farma i životinje", oblici: "Osnovni oblici" };

export const CARE_SHORT = "Peru se ručno, isključivo mlakom vodom, i nikako se ne stavljaju u mašinu za sudove.";

const plural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};
const qty = (n) => (n === 1 ? "1 modlica" : `Set od ${n} ${plural(n, "modlica", "modlice", "modlica")}`);

const authors = {};
for (let n = 1; n <= 33; n++) {
  const info = fs.readFileSync(path.join(SRC, `Model ${n}`, "Info.txt"), "utf8");
  authors[n] = (info.match(/Autor:\s*(.*)/)?.[1] ?? "").trim();
}

const products = [];
for (const [n, slug, name, theme, pcs, price, what, who, opt = {}] of SPEC) {
  const label = opt.label ?? qty(pcs);
  const stampLine = opt.stamp ? " Uz sekač dolazi i pečat za utiskivanje detalja u testo." : "";
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  products.push({
    slug,
    name,
    category: "modlice",
    price,
    compareAt: null,
    lead: `${pcs === 1 ? "Modlica" : "Set modlica"} za kolače: ${what}.${stampLine} Štampano od PLA plastike u beloj boji, po porudžbini.`,
    forWhom: `Za ${who}. Odličan poklon za one koji vole da peku i da se igraju sa testom, plastelinom i keramičkom glinom.`,
    dimension: label,
    colors: COLORS,
    collection: "modlice",
    theme,
    pieces: pcs,
    author: authors[n],
    images: [
      { src: `/images/products/${slug}/1.webp`, alt: `${name}, bele 3D štampane modlice za kolače, Lumora` },
      { src: `/images/products/${slug}/2.webp`, alt: `${name} na drvenom stolu sa brašnom, pogled odozgo` },
    ],
    seoTitle: `${name} – modlice za kolače | Lumora`,
    seoDescription: `${name}: ${label.toLowerCase()}, bele 3D štampane modlice za testo, plastelin i keramičku glinu. ${price.toLocaleString("sr-RS")} RSD, pouzeće, dostava po Srbiji.`,
    featured: false,
    bestseller: false,
    addedAt: "2026-12-09",
    copy: {
      title: `${name} – bele modlice za kolače`,
      body: [
        `${name} čini ${what}. ${THEME_USE[theme]} Namenjen je za ${who}.`,
        `Modlice se štampaju po porudžbini od PLA plastike, uvek u beloj boji, sloj po sloj, pa se na površini vide fine linije štampe. ${CARE_SHORT}`,
      ],
      faq: [
        { q: "Kako se peru modlice?", a: "Ručno i isključivo mlakom vodom, uz malo blagog deterdženta i mekanu četkicu, pa se odmah osuše. Nikako ih ne stavljati u mašinu za sudove, ne prokuvavati ih i ne ostavljati blizu toplote: PLA već na oko 55–60 °C počinje da omekšava i da se deformiše." },
        { q: "Mogu li da izaberem boju modlica?", a: "Ne, sve Lumora modlice se rade u beloj boji." },
      ],
    },
    sourceHandle: "",
  });
}

fs.writeFileSync(
  path.join(ROOT, "src/data/modlice.json"),
  JSON.stringify(
    {
      _uputstvo: "MODLICE (sekači za kolače). Generisano skriptom scripts/gen-modlice.mjs; tekstove možeš direktno menjati ovde. 'theme' je tema za filter na /modlice/, 'author' je autor originalnog dizajna (prikazuje se pri dnu stranice proizvoda). Posle izmene pokreni: node scripts/sync-novo.mjs",
      themes: THEME_LABEL,
      products,
    },
    null,
    1,
  ),
  "utf8",
);
console.log(`✓ modlice.json: ${products.length} proizvoda`);

if (!SKIP_IMAGES) {
  for (const [n, slug] of SPEC) {
    const dir = path.join(SRC, `Model ${n}`);
    const f = fs.readdirSync(dir).find((x) => x.startsWith("Slika - pozadina") && /\.(jpe?g|png|webp)$/i.test(x));
    if (!f) {
      console.warn(`! Model ${n}: nema slike`);
      continue;
    }
    const out = path.join(ROOT, "public/images/products", slug);
    fs.mkdirSync(out, { recursive: true });
    const input = path.join(dir, f);
    const meta = await sharp(input).metadata();
    const cropW = Math.round(meta.height * 0.8);
    const left = Math.round((meta.width - cropW) / 2);
    const crop = () => sharp(input).extract({ left, top: 0, width: cropW, height: meta.height });
    await crop().resize(800, 1000).webp({ quality: 68 }).toFile(path.join(out, "1.webp"));
    await crop().resize(1100, 1375).webp({ quality: 66 }).toFile(path.join(out, "1-lg.webp"));
    await sharp(input).resize(1000, 750).webp({ quality: 66 }).toFile(path.join(out, "2.webp"));
    await sharp(input).resize(1600, 1200).webp({ quality: 62 }).toFile(path.join(out, "2-lg.webp"));
  }
  console.log("✓ slike obrađene");
}
