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
import { slavaNovi, slavaNoveSlike, RETIRED } from "./slava-novi.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.env.MODLICE_SRC || "C:/Users/Zeljko/Desktop/Lumora/Lumora sekaci";
const SKIP_IMAGES = process.argv.includes("--no-images");

const COLORS = ["white"];

/** [n, slug, naziv, tema, komada, cena, "šta je", "za koga/povod", opcije] */
const SPEC = [
  [1, "mickey-mouse-set-modlica", "Mickey Mouse set modlica", "crtani", 4, 1700, "likovi i detalji iz omiljenog crtaća", "dečje rođendane i žurke u stilu Mickeyja", { stamp: true }],
  [2, "masna-modlica-sa-pecatom", "Mašna modlica sa pečatom", "oblici", 1, 550, "mašna od oko 8 cm, sa pečatom za utiskivanje", "krštenja, bebi žurke, devojačke večeri i poklon-kolačiće", { stamp: true }],
  [3, "mini-cvetici-set-modlica", "Mini cvetići set modlica", "cvece", 15, 1290, "15 sitnih cvetnih oblika", "mini kolačiće, ukrašavanje torte i proletnje poklon-kutije"],
  [4, "set-okruglih-modlica", "Set okruglih modlica", "oblici", 5, 690, "pet krugova u veličinama od oko 5 do 10 cm", "svakodnevno pečenje, kolače, kekse i oblikovanje testa po meri"],
  [5, "veliki-bozicni-set-modlica", "Veliki božićni set modlica", "bozic", 8, 2190, "osam božićnih motiva", "praznično pečenje, medenjake i poklon-kutije za Božić i Novu godinu"],
  [6, "pokemon-set-modlica", "Pokémon set modlica", "crtani", 5, 2100, "likovi iz Pokémon sveta, sekači sa pečatom", "dečje rođendane i ljubitelje Pokémona", { stamp: true }],
  [7, "bluey-set-modlica", "Bluey set modlica", "crtani", 3, 2200, "tri Bluey motiva, svaki sa sekačem i pečatom", "rođendane male dece koja obožavaju Bluey", { stamp: true, label: "Set od 3 dizajna (sekač i pečat za svaki)" }],
  [8, "farma-set-modlica", "Farma set modlica", "farma", 12, 2090, "životinje sa farme, štala i ograda", "dečje rođendane na temu farme i pečenje sa najmlađima"],
  [9, "harry-potter-set-modlica", "Harry Potter set modlica", "crtani", 4, 1900, "motivi iz čarobnog sveta Harry Pottera", "rođendane, tematske žurke i ljubitelje serijala"],
  [10, "spongebob-set-modlica", "SpongeBob set modlica", "crtani", 5, 2100, "likovi iz crtaća SpongeBob SquarePants", "dečje rođendane i veselu kuhinju"],
  [11, "zivotinje-sa-farme-set-modlica", "Životinje sa farme set modlica", "farma", 7, 1590, "sedam životinja sa farme", "dečje rođendane, igru sa plastelinom i keramičkom glinom"],
  [12, "cvece-set-modlica-sa-pecatom", "Cveće set modlica sa pečatom", "cvece", 4, 1190, "četiri cveta, svaki sa sekačem i pečatom", "proleće, Dan žena, bebi žurke i rođendane", { stamp: true, label: "Set od 4 cveta (sekač i pečat za svaki)" }],
  [13, "pikachu-set-modlica", "Pikachu set modlica", "crtani", 4, 1500, "Pikachu i još tri Pokémon lika", "male ljubitelje Pokémona i dečje rođendane"],
  [14, "cvetne-modlice-sa-pecatom", "Cvetne modlice sa pečatom", "cvece", 12, 2490, "dvanaest cvetnih dizajna, svaki sa sekačem i pečatom", "proleće, venčanja, krštenja i ukrašavanje torti", { stamp: true, label: "Set od 12 cvetnih dizajna (sekač i pečat za svaki)" }],
  [15, "spider-man-set-modlica", "Spider-Man set modlica", "crtani", 5, 1800, "Spider-Man motivi, sekači sa pečatom", "rođendane malih superheroja", { stamp: true }],
  [16, "paw-patrol-set-modlica", "Paw Patrol set modlica", "crtani", 7, 3100, "sedam motiva iz crtaća Paw Patrol", "rođendane dece koja vole psiće spasioce"],
  [17, "bozicne-modlice-set", "Božićne modlice set", "bozic", 5, 1390, "pet božićnih motiva sa pečatima", "praznično pečenje sa decom", { stamp: true }],
  [18, "bozicna-modlica-sa-pecatom", "Božićna modlica sa pečatom", "bozic", 1, 490, "jedan božićni motiv sa sekačem i pečatom", "poklon-kolačiće i prve pokušaje sa modlicama", { stamp: true }],
  [19, "bozicna-kolekcija-modlica-i-pecata", "Božićna kolekcija modlica i pečata", "bozic", 5, 1590, "pet božićnih motiva sa pečatima", "praznične keksiće i poklone za komšije i kolege", { stamp: true }],
  [20, "bozicni-set-modlica-navidad", "Božićni set modlica Navidad", "bozic", 8, 1990, "osam božićnih motiva", "novogodišnje pečenje, medenjake i poklon-kutije"],
  [21, "harry-potter-mega-set-modlica", "Harry Potter mega set modlica", "crtani", 10, 3500, "deset motiva iz sveta Harry Pottera", "rođendane, tematske žurke i prave fanove"],
  [22, "velika-bozicna-kolekcija-modlica", "Velika božićna kolekcija modlica", "bozic", 13, 2890, "trinaest božićnih motiva sa pečatima", "velika praznična pečenja i darivanje kutija sa kolačićima", { stamp: true }],
  [23, "super-mario-set-modlica", "Super Mario set modlica", "crtani", 5, 1900, "Mario i prijatelji iz igrice", "rođendane gejmera i porodične žurke"],
  [24, "bozicne-modlice-set-od-10", "Božićne modlice set od 10", "bozic", 10, 1890, "deset božićnih motiva", "praznično pečenje za celu porodicu"],
  [25, "huntrix-set-modlica", "Huntrix set modlica", "crtani", 4, 1700, "Huntrix motivi iz crtanog hita KPop Demon Hunters", "rođendane i žurke ljubitelja K-popa"],
  [26, "merry-christmas-modlica-sa-pecatom", "Merry Christmas modlica sa pečatom", "bozic", 1, 590, "kolačić sa natpisom Merry Christmas, sekač i pečat", "praznične poklone i čestitke koje se jedu", { stamp: true }],
  [27, "minecraft-set-modlica", "Minecraft set modlica", "crtani", 5, 1500, "motivi iz igre Minecraft", "rođendane gejmera i tematske žurke"],
  [28, "patuljak-modlica", "Patuljak modlica", "bozic", 1, 450, "veseli patuljak (gnome)", "novogodišnje i zimske kolačiće"],
  [29, "grinch-set-modlica", "Grinch set modlica", "bozic", 8, 3000, "osam motiva sa Grinčovim likovima", "novogodišnje žurke i ljubitelje Grinča"],
  [30, "bulls-eye-set-modlica", "Bull's Eye set modlica", "crtani", 2, 650, "dva motiva Bull's Eye", "dečje rođendane i ljubitelje crtaća"],
  [31, "pahuljica-modlica-sa-pecatom", "Pahuljica modlica sa pečatom", "bozic", 1, 490, "pahuljica sa sekačem i pečatom", "zimske kolačiće i ukrašavanje novogodišnjih poklona", { stamp: true }],
  [32, "tradicionalne-bozicne-modlice", "Tradicionalne božićne modlice", "bozic", 7, 1690, "sedam tradicionalnih božićnih motiva", "klasično božićno pečenje i medenjake"],
  [33, "minecraft-modlica", "Minecraft modlica", "crtani", 1, 700, "jedan motiv iz igre Minecraft", "mlade gejmere i tematske rođendane"],
];


/**
 * SEO (istraživanje preko Perplexity-ja, 10. 12. 2026): srpski Google (.rs) — glavna fraza "modlice za kolače",
 * za kekse "modlice za kekse"; likove ljudi kucaju fonetski (Spajdermen, Hari Poter, Sunđer Bob, Miki Maus, Grinč),
 * a Pokemon i Minecraft bez akcenata/prevoda. Engleski naziv ide kao sekundarna varijanta u tekst.
 * n: [novi naziv | null, naslov (do 51 znak, bez "| Lumora"), engleski naziv ili "", ključne reči...]
 */
const SEO = {
  1: [ "Miki Maus set modlica", "Miki Maus modlice za kolače i kekse – set", "Mickey Mouse", "miki maus modlice za kekse", "miki maus modlice za rođendansku tortu", "mickey mouse modlice za kolače"],
  2: [ null, "Modlica mašna za kekse sa pečatom", "", "modlica mašna za kekse", "pečat za kekse mašna", "modlice za kolače mašna", "modlice za krštenje"],
  3: [ null, "Mini modlice za kekse u obliku cveća – set od 15", "", "mini modlice za kekse", "modlice za cveće za kolače", "modlice za prolećne kekse"],
  4: [ null, "Okrugle modlice za kekse – set od 5 veličina", "", "okrugle modlice za kekse", "sekači za kolače krug", "modlice za kolače set"],
  5: [ null, "Božićne modlice za kekse – veliki set od 8", "", "modlice za božićne kekse", "božićni set modlica za kolače", "modlice za novogodišnje kekse"],
  6: [ "Pokemon set modlica", "Pokemon modlice za kekse i tortu – set sa pečatom", "Pokémon", "pokemon modlice za kekse", "pokemon modlice za rođendansku tortu", "pokemon sekači za kolače"],
  7: [ "Blui set modlica", "Blui (Bluey) modlice za kekse sa pečatom", "Bluey", "blui modlice za kekse", "blui modlice za rođendansku tortu", "bluey modlice za kolače"],
  8: [ null, "Modlice za kekse farma – set od 12 motiva", "", "modlice za kekse farma", "modlice za rođendan farma", "modlice za životinje za kolače"],
  9: [ "Hari Poter set modlica", "Hari Poter modlice za kekse i tortu – set", "Harry Potter", "hari poter modlice za kekse", "hari poter modlice za rođendansku tortu", "harry potter modlice za kolače"],
  10: [ "Sunđer Bob set modlica", "Sunđer Bob modlice za kekse i tortu – set", "SpongeBob", "sunđer bob modlice za kekse", "sunđer bob modlice za rođendansku tortu", "spongebob modlice za kolače"],
  11: [ null, "Modlice za kekse životinje sa farme – set od 7", "", "modlice za kekse životinje", "modlice za životinje sa farme", "modlice za rođendan farma"],
  12: [ null, "Modlice za kekse cveće sa pečatom – set od 4", "", "modlice za cveće za kolače", "pečat za kekse cveće", "modlice za prolećne kekse"],
  13: [ null, "Pikachu modlice za kekse – Pokemon set od 4", "Pokémon", "pikachu modlice za kekse", "pokemon modlice za kekse", "pokemon modlice za rođendansku tortu"],
  14: [ null, "Cvetne modlice za kekse sa pečatom – set od 12", "", "cvetne modlice za kekse", "modlice za cvetne motive za tortu", "pečat za kekse cveće", "modlice za leptire i cveće"],
  15: [ "Spajdermen set modlica", "Spajdermen modlice za kekse i tortu sa pečatom", "Spider-Man", "spajdermen modlice za kekse", "spajdermen modlice za rođendansku tortu", "spiderman modlice za kolače"],
  16: [ "Patrolne šape set modlica", "Patrolne šape modlice za kekse i tortu – set", "Paw Patrol", "patrolne šape modlice za kekse", "patrolne šape modlice za rođendansku tortu", "paw patrol modlice za kolače"],
  17: [ null, "Božićne modlice za kekse sa pečatom – set od 5", "", "modlice za božićne kekse", "božićne modlice sa pečatom", "modlice za novogodišnje kekse"],
  18: [ null, "Božićna modlica za kekse sa pečatom", "", "modlica za božićne kekse", "božićna modlica sa pečatom", "modlice za novogodišnje kekse"],
  19: [ null, "Božićne modlice i pečati za kekse – set od 5", "", "božićne modlice i pečati za kekse", "modlice za božićne kekse", "božićni set modlica za kolače"],
  20: [ null, "Božićne modlice za kekse Navidad – set od 8", "", "božićne modlice za kekse", "božićni set modlica za kolače", "modlice za novogodišnje kekse"],
  21: [ "Hari Poter mega set modlica", "Hari Poter modlice za kekse – mega set od 10", "Harry Potter", "hari poter modlice za kekse", "hari poter modlice za rođendansku tortu", "harry potter modlice za kolače"],
  22: [ null, "Božićne modlice i pečati za kekse – set od 13", "", "božićne modlice i pečati za kekse", "modlice za božićne kekse", "božićni set modlica za kolače"],
  23: [ null, "Super Mario modlice za kekse i tortu – set", "Mario", "super mario modlice za kekse", "super mario modlice za rođendansku tortu", "mario modlice za kolače"],
  24: [ null, "Božićne modlice za kekse – set od 10 motiva", "", "modlice za božićne kekse", "božićni set modlica za kolače", "modlice za novogodišnje kekse"],
  25: [ null, "Huntrix modlice za kekse – KPop Demon Hunters", "KPop Demon Hunters", "huntrix modlice za kekse", "kpop demon hunters modlice za kolače", "modlice za rođendan devojčice"],
  26: [ null, "Merry Christmas modlica za kekse sa pečatom", "", "merry christmas modlica za kekse", "božićna modlica sa pečatom", "pečat za kekse božić"],
  27: [ null, "Minecraft modlice za kekse i tortu – set od 5", "Majnkraft", "minecraft modlice za kekse", "minecraft modlice za rođendansku tortu", "modlice za rođendan dečaka"],
  28: [ null, "Božićni patuljak modlica za kekse", "", "božićni patuljak modlica za kekse", "modlica patuljak", "modlice za novogodišnje kekse"],
  29: [ "Grinč set modlica", "Grinč modlice za kekse i tortu – set od 8", "Grinch", "grinč modlice za kekse", "grinč modlice za rođendansku tortu", "grinch modlice za kolače"],
  30: [ null, "Bull's Eye modlice za kekse – set od 2", "", "bull's eye modlice za kekse", "modlice za rođendan dečaka", "modlice za kolače set"],
  31: [ null, "Pahuljica modlica za kekse sa pečatom", "", "modlica pahuljica za kekse", "pečat za kekse pahuljica", "modlice za novogodišnje kekse"],
  32: [ null, "Tradicionalne božićne modlice za kekse – set od 7", "", "tradicionalne božićne modlice", "modlice za božićne kekse", "božićni set modlica za kolače"],
  33: [ null, "Minecraft modlica za kekse", "Majnkraft", "minecraft modlica za kekse", "minecraft modlice za rođendansku tortu", "modlice za rođendan dečaka"],
};
const COMMON_KW = ["modlice za kolače", "modlice za kekse", "sekači za kolače", "modle za kolače"];

/**
 * SLAVSKE MODLICE (15 komada, 10. 12. 2026). Slike: C:\Users\Zeljko\Desktop\Lumora\Lumora slavski sekaci\Slavski model N\Slika - pozadina.*
 * Cene i fraze: Perplexity istraživanje srpskog tržišta (KupujemProdajem: pojedinačne modle 200–350 RSD, pečati 250–850, modla+pečat 500–1.200;
 * preporuka: mali motiv 350–450, krst/golub 450–600, pločica "Srećna slava" 700–900). Ne pisati "100% bezbedno za hranu" bez sertifikata.
 * [n, slug, naziv, cena, "šta je", naslov (do 51 znak), ključne reči...]
 */
const SRC_SLAVA = process.env.MODLICE_SRC_SLAVA || "C:/Users/Zeljko/Desktop/Lumora/Lumora slavski sekaci";
const SLAVA = [
  [1, "pravoslavni-krst-modla-za-slavski-kolac", "Pravoslavni krst I – modla za slavski kolač", 550, "pravoslavni krst sa tri prečke, osnovni ukras slavskog kolača", "Krst modla za slavski kolač sa pečatom", "krst modla za slavski kolač", "pravoslavni krst za slavski kolač", "pečat za slavski kolač krst"],
  [2, "pravoslavni-krst-2-modla-za-slavski-kolac", "Pravoslavni krst II – modla za slavski kolač", 550, "druga varijanta pravoslavnog krsta sa tri prečke", "Krst sa tri prečke modla za slavski kolač", "krst sa tri prečke modla", "pravoslavni krst za slavski kolač", "slavski sekač krst"],
  [3, "golub-modla-za-slavski-kolac", "Golub sa grančicom – modla za slavski kolač", 550, "golub sa grančicom, simbol mira", "Golub modla za slavski kolač sa pečatom", "golub modla za slavski kolač", "golub za slavski kolač", "slavski sekač golub"],
  [4, "burence-modla-za-slavski-kolac", "Burence – modla za slavski kolač", 450, "burence, motiv za ukrašavanje slavskog kolača", "Burence modla za slavski kolač sa pečatom", "burence modla za slavski kolač", "bure za slavski kolač", "slavski sekač burence"],
  [5, "klas-modla-za-slavski-kolac", "Klas – modla za slavski kolač", 450, "klas, motiv za ukrašavanje slavskog kolača", "Klas modla za slavski kolač sa pečatom", "klas modla za slavski kolač", "klas za slavski kolač", "slavski sekač klas"],
  [6, "snop-psenice-modla-za-slavski-kolac", "Snop pšenice – modla za slavski kolač", 550, "snop pšenice, simbol žita i berićeta", "Snop pšenice modla za slavski kolač i žito", "snop pšenice modla za slavski kolač", "modla za slavsko žito", "slavski sekač pšenica"],
  [7, "zir-modla-za-slavski-kolac", "Žir – modla za slavski kolač", 450, "žir, hrastov motiv za ukrašavanje kolača", "Žir modla za slavski kolač sa pečatom", "žir modla za slavski kolač", "hrastov žir za kolač", "slavski sekač žir"],
  [8, "krst-sa-pupoljcima-modla-za-slavski-kolac", "Krst sa pupoljcima – modla za slavski kolač", 550, "krst sa pupoljcima na krajevima", "Krst sa pupoljcima modla za slavski kolač", "krst sa pupoljcima modla", "krst za slavski kolač", "pečat za slavski kolač krst"],
  [9, "pletenica-bordura-modla-za-slavski-kolac", "Pletenica (bordura) – modla za slavski kolač", 450, "pletena traka za ivicu i ukras oko kolača", "Pletenica bordura za slavski kolač – modla", "pletenica bordura za slavski kolač", "pletena traka za kolač", "slavski sekač pletenica"],
  [10, "plocica-srecna-slava-pecat-za-slavski-kolac", "Pločica „Srećna slava“ – pečat za slavski kolač", 800, "pravougaona pločica sa natpisom „Срећна слава“ ćirilicom", "Pečat „Srećna slava“ za slavski kolač", "pečat srećna slava za slavski kolač", "pečat za slavski kolač", "srećna slava pločica"],
  [11, "otvorena-knjiga-sa-krstom-modla-za-slavski-kolac", "Otvorena knjiga sa krstom – modla za slavski kolač", 700, "otvorena knjiga sa krstom", "Knjiga sa krstom modla za slavski kolač", "knjiga sa krstom modla za slavski kolač", "otvorena knjiga za slavski kolač", "slavski sekač knjiga"],
  [12, "list-modla-za-slavski-kolac", "List – modla za slavski kolač", 450, "list za ukrašavanje uz grožđe i klas", "List modla za slavski kolač sa pečatom", "list modla za slavski kolač", "list za slavski kolač", "slavski sekač list"],
  [13, "psenicni-klas-modla-za-slavski-kolac", "Pšenični klas – modla za slavski kolač", 450, "pšenični klas, simbol žita i berićeta", "Pšenični klas modla za slavski kolač", "pšenični klas modla za slavski kolač", "modla za slavsko žito", "slavski sekač pšenični klas"],
  [14, "hrastov-list-modla-za-slavski-kolac", "Hrastov list – modla za slavski kolač", 450, "hrastov list, motiv za ukrašavanje kolača", "Hrastov list modla za slavski kolač", "hrastov list modla za slavski kolač", "hrastov list za kolač", "slavski sekač hrastov list"],
  [15, "grozdje-modla-za-slavski-kolac", "Grožđe – modla za slavski kolač", 550, "grozd grožđa, motiv za ukrašavanje slavskog kolača", "Grožđe modla za slavski kolač sa pečatom", "grožđe modla za slavski kolač", "grozd za slavski kolač", "slavski sekač grožđe"],
];
const SLAVA_KW = ["modle za slavski kolač", "pečat za slavski kolač", "slavski sekači", "poklon za slavu", "poklon za prvu slavu"];

const THEME_USE = {
  crtani: "Kad dete vidi svog omiljenog lika na tanjiru, pečenje postaje deo rođendana: testo se izreže u oblik, a detalji se dopune glazurom ili bojom po želji. Odlično za kolače koje deca rado ukrašavaju sama.",
  bozic: "Praznično pečenje dobija jasan oblik: testo se izreže modlicom, ispeče i ukrasi, a gotovi kolačići se slažu u kutije za poklon. Ista modlica može da se koristi svake godine.",
  cvece: "Cvetni oblici dobro stoje na kolačićima za proleće, krštenja, venčanja i rođendane. Mogu da se ukrase tankom glazurom ili ostave jednostavni, jer oblik sam nosi izgled.",
  farma: "Životinje i motivi sa farme su siguran izbor za dečje rođendane i zajedničko pečenje: oblici su jasni i lako se prepoznaju, pa i najmlađi znaju šta prave.",
  oblici: "Osnovni oblici su modlice za svaki dan: rade sa testom za kekse i kolače, ali i sa plastelinom i keramičkom glinom, pa dobro idu i u radionicu s decom.",
};
const THEME_LABEL = { crtani: "Crtani junaci i igre", bozic: "Božić i praznici", cvece: "Cveće i proleće", farma: "Farma i životinje", oblici: "Osnovni oblici", slava: "Slava i pravoslavni motivi" };

export const CARE_SHORT = "Peru se ručno, isključivo mlakom vodom, i nikako se ne stavljaju u mašinu za sudove.";

const seoDesc = (kw, label, price) => {
  const d = `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${label.replace(/\s*\(.*\)/, "").toLowerCase()}. Bele 3D štampane modlice za testo i plastelin. ${price.toLocaleString("sr-RS")} RSD, pouzeće, dostava po Srbiji.`;
  if (d.length > 158) throw new Error("opis predug: " + d);
  return d;
};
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

// Slike ovih modlica prikazuju komade u boji (pregled slika, 11.12.2026); šalju se uvek bele, pa stranica proizvoda to kaže.
// Kad se slika zameni belom, skini slug sa liste.
const COLOR_IMAGE = new Set(["mickey-mouse-set-modlica", "masna-modlica-sa-pecatom", "mini-cvetici-set-modlica", "veliki-bozicni-set-modlica", "farma-set-modlica", "harry-potter-set-modlica", "spongebob-set-modlica", "zivotinje-sa-farme-set-modlica", "cvece-set-modlica-sa-pecatom", "pikachu-set-modlica", "cvetne-modlice-sa-pecatom", "spider-man-set-modlica", "paw-patrol-set-modlica", "bozicna-modlica-sa-pecatom", "bozicna-kolekcija-modlica-i-pecata", "bozicni-set-modlica-navidad", "velika-bozicna-kolekcija-modlica", "super-mario-set-modlica", "huntrix-set-modlica", "merry-christmas-modlica-sa-pecatom", "patuljak-modlica", "grinch-set-modlica", "bulls-eye-set-modlica", "tradicionalne-bozicne-modlice", "minecraft-modlica"]);
const COLOR_NOTE = "Na slici je modlica u boji radi prikaza. Šaljemo je u beloj boji.";

const products = [];
for (const [n, slug, name0, theme, pcs, price, what, who, opt = {}] of SPEC) {
  const [newName, seoTitle, eng, ...kw] = SEO[n];
  const name = newName ?? name0;
  if (seoTitle.length > 51) throw new Error(`naslov ${n} ima ${seoTitle.length} znakova`);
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
      { src: `/images/products/${slug}/1.webp`, alt: `${kw[0]} – ${name}, bele 3D štampane modlice, Lumora` },
      { src: `/images/products/${slug}/2.webp`, alt: `${name} za kolače i kekse na drvenom stolu sa brašnom, pogled odozgo` },
    ],
    seoTitle: `${seoTitle} | Lumora`,
    seoDescription: seoDesc(kw[0], label, price),
    keywords: [...kw, ...COMMON_KW],
    featured: false,
    bestseller: false,
    // zaštićeni likovi: ostaju na sajtu, ali nikad u reklamama (Meta katalog, piksel)
    ...(theme === "crtani" || slug === "grinch-set-modlica" ? { noAds: true } : {}),
    ...(COLOR_IMAGE.has(slug) ? { imageNote: COLOR_NOTE } : {}),
    addedAt: "2026-12-09",
    copy: {
      title: seoTitle,
      body: [
        `${name} čini ${what}. ${THEME_USE[theme]} Namenjen je za ${who}.`,
        `Modlice se štampaju po porudžbini od PLA plastike, uvek u beloj boji, sloj po sloj, pa se na površini vide fine linije štampe. ${CARE_SHORT}${eng ? ` Traži se i kao ${eng} modlice, sekači za kolače i kalupi za kekse.` : " Traže se i kao sekači za kolače, modle za kekse i kalupi za kekse."}`,
      ],
      faq: [
        { q: "Kako se peru modlice?", a: "Ručno i isključivo mlakom vodom, uz malo blagog deterdženta i mekanu četkicu, pa se odmah osuše. Nikako ih ne stavljati u mašinu za sudove, ne prokuvavati ih i ne ostavljati blizu toplote: PLA već na oko 55–60 °C počinje da omekšava i da se deformiše." },
        { q: "Mogu li da izaberem boju modlica?", a: "Ne, sve Lumora modlice se rade u beloj boji." },
      ],
    },
    sourceHandle: "",
  });
}

// novi slavski proizvodi (setovi, sveci, pečati sa prezimenom) idu pre pojedinačnih motiva
const slavaPrice = Object.fromEntries(SLAVA.map((r) => [r[1], r[3]]));
products.push(
  ...slavaNovi({
    colors: COLORS,
    careShort: CARE_SHORT,
    careFaq: { q: "Kako se peru?", a: "Ručno i isključivo mlakom vodom, uz malo blagog deterdženta i mekanu četkicu, pa se odmah osuše. Nikako u mašinu za sudove, bez prokuvavanja i dalje od toplote." },
    priceOf: (slug) => slavaPrice[slug],
  }),
);

for (const [n, slug, name, price, what, seoTitle, ...kw] of SLAVA) {
  if (seoTitle.length > 51) throw new Error(`slava ${n}: naslov ima ${seoTitle.length} znakova`);
  const desc = `${kw[0].charAt(0).toUpperCase() + kw[0].slice(1)}: sekač sa pečatom 6,5–8 cm, bela 3D štampana modla. ${price.toLocaleString("sr-RS")} RSD, pouzeće, dostava po Srbiji.`;
  if (desc.length > 158) throw new Error("opis predug: " + desc);
  products.push({
    slug,
    name,
    category: "modlice",
    price,
    compareAt: null,
    lead: `Sekač sa pečatom za slavski kolač i slavsku trpezu: ${what}. Uz sekač dolazi i pečat za utiskivanje detalja u testo. Veličina je od oko 6,5 do 8 cm, zavisno od motiva. Štampano od PLA plastike u beloj boji, po porudžbini.`,
    forWhom: "Za slavski kolač, ukrase od testa i kolačiće za slavsku trpezu. Lep poklon za prvu slavu mladog para ili za domaćicu koja sama ukrašava kolač.",
    dimension: "1 modlica sa pečatom, 6,5–8 cm",
    colors: COLORS,
    collection: "modlice",
    theme: "slava",
    pieces: 1,
    author: "",
    images: [
      { src: `/images/products/${slug}/1.webp`, alt: `${kw[0]} – ${name}, bela 3D štampana modla, Lumora` },
      { src: `/images/products/${slug}/2.webp`, alt: `${name} na drvenom stolu sa brašnom, pogled odozgo` },
    ],
    seoTitle: `${seoTitle} | Lumora`,
    seoDescription: desc,
    keywords: [...kw, ...SLAVA_KW],
    featured: false,
    bestseller: false,
    addedAt: "2026-12-10",
    copy: {
      title: seoTitle,
      body: [
        `${name.split(" – ")[0]} je ${what}. Sekačem se iz testa izreže oblik, pečatom se utisnu detalji, a gotov ukras ide na slavski kolač ili se peče kao kolačić za slavsku trpezu.`,
        `Modla se štampa po porudžbini od PLA plastike, uvek u beloj boji, pa se na površini vide fine linije štampe. ${CARE_SHORT} Traži se i kao pečat za slavski kolač, slavski sekač ili kalup za slavski kolač.`,
      ],
      faq: [
        { q: "Koliko je velika modla?", a: "Slavske modle su veličine od oko 6,5 do 8 cm, zavisno od motiva, a tačna mera zavisi od oblika. Dovoljno su velike za ukras na slavskom kolaču i za kolačiće." },
        { q: "Kako se koristi za slavski kolač?", a: "Testo se razvalja, sekač se utisne i izvadi oblik, pa se pečatom utisnu detalji. Ukras se stavlja na kolač pre pečenja ili se peče zasebno. Pre upotrebe sekač i pečat lagano pobrašniti da se testo ne lepi." },
        { q: "Kako se peru modlice?", a: "Ručno i isključivo mlakom vodom, uz malo blagog deterdženta i mekanu četkicu, pa se odmah osuše. Nikako ih ne stavljati u mašinu za sudove, ne prokuvavati ih i ne ostavljati blizu toplote: PLA već na oko 55–60 °C počinje da omekšava i da se deformiše." },
        { q: "Mogu li da izaberem boju modlice?", a: "Ne, sve Lumora modlice se rade u beloj boji." },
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
// spisak svih modlica (slug) za pravilo besplatne dostave u pregledaču i na serveru
fs.writeFileSync(
  path.join(ROOT, "src/data/modlice-slugs.json"),
  JSON.stringify([...products.map((p) => p.slug), ...RETIRED], null, 1) + "\n",
  "utf8",
);
// setovi ne ulaze u akciju 2+1 (v. src/lib/promo.ts)
fs.writeFileSync(
  path.join(ROOT, "src/data/promo-iskljuceni.json"),
  JSON.stringify(products.filter((p) => p.setItems).map((p) => p.slug), null, 1) + "\n",
  "utf8",
);
// mala lista za Meta piksel u pregledaču (da ne učitava ceo modlice.json)
fs.writeFileSync(
  path.join(ROOT, "src/data/no-ads.json"),
  JSON.stringify(
    [
      ...products.filter((p) => p.noAds).map((p) => p.slug),
      // i ostali proizvodi sa oznakom noAds (npr. Grinch figura u novo.json)
      ...JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/novo.json"), "utf8")).products.filter((p) => p.noAds).map((p) => p.slug),
    ],
    null,
    1,
  ) + "\n",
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
  for (const [n, slug] of SLAVA) {
    const dir = path.join(SRC_SLAVA, fs.readdirSync(SRC_SLAVA).find((x) => x === `Slavski model ${n}` || x.startsWith(`Slavski model ${n} - `)) ?? `Slavski model ${n}`);
    const f = fs.readdirSync(dir).find((x) => x.startsWith("Slika - pozadina") && /\.(jpe?g|png|webp)$/i.test(x));
    if (!f) {
      console.warn(`! Slavski model ${n}: nema slike`);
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
  await slavaNoveSlike(sharp, SRC_SLAVA, path.join(ROOT, "public/images/products"));
  console.log("✓ slike obrađene");
}
