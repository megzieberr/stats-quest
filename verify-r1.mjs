/* ============================================================
   VERIFY · RONDTE 1        node verify-r1.mjs
   ------------------------------------------------------------
   Rol elke vaardigheid honderde kere en kontroleer die antwoorde
   ONAFHANKLIK teen statlib. Niks gaan na sy foon toe voordat dit
   hier deur is nie.

   Wat getoets word:
     1. elke generator lewer 'n volledige vraag (geen null, geen leë veld)
     2. meerkeuse: presies EEN korrekte opsie, geen twee dieselfde etikette
     3. calcdo: die goal se waarde stem met statlib se herberekening ooreen
     4. getalle wys 'n desimale KOMMA, nooit 'n punt nie
     5. uitskieters: die Ja/Nee-antwoord stem met die werklike grenstoets
     6. die rondte self: 12 vrae, regte volgorde, niks geblok nie
   ============================================================ */
import { mean, sortAsc, quartilesExclusive, outlierBounds } from "./js/statlib.js";
import { ALLE_VAARDIGHEDE, rondte1 } from "./js/rondes/r1-ongegroepeer.js";

let foute = 0, toetse = 0;
const gesien = new Set();                       // dieselfde fout 300 keer help niemand
const fout = (waar, boodskap) => {
  foute++;
  const sleutel = waar + "|" + String(boodskap).slice(0, 60);
  if (gesien.has(sleutel)) return;
  gesien.add(sleutel);
  console.log(`  ✗ ${waar}: ${boodskap}`);
};
const kyk = (waar, voorwaarde, boodskap) => { toetse++; if (!voorwaarde) fout(waar, boodskap); };

const plat = h => String(h == null ? "" : h).replace(/<[^>]*>/g, "");

/* ---- 1 · elke vraag is volledig ---- */
function kontroleerVraag(naam, q) {
  kyk(naam, q != null, "generator gee null terug");
  if (!q) return;
  kyk(naam, !!q.type, "geen type nie");
  kyk(naam, !!q.prompt, "geen prompt nie");

  const teks = plat(q.prompt) + plat(q.hint) + plat(q.answerLabel);
  kyk(naam, !/undefined|NaN|\[object/.test(teks), `stukkende teks: ${teks.slice(0, 90)}`);

  // desimale komma, nooit 'n punt tussen twee syfers
  kyk(naam, !/\d\.\d/.test(teks), `desimale PUNT in die teks: ${teks.match(/\d\.\d[\d]*/)}`);
  // 'n gewone koppelteken voor 'n syfer: die blaaier mag daar 'n reël breek
  kyk(naam, !/-\d/.test(teks), `KOPPELTEKEN voor 'n syfer (moet U+2212 wees): ${teks.match(/.{0,12}-\d.{0,8}/)}`);

  if (q.type === "mc") kontroleerOpsies(naam, q.options);

  if (q.type === "steps") {
    kyk(naam, Array.isArray(q.steps) && q.steps.length >= 2, "steps-ketting te kort");
    q.steps.forEach((st, i) => {
      kyk(`${naam}.stap${i + 1}`, !!st.prompt, "geen prompt nie");
      kontroleerOpsies(`${naam}.stap${i + 1}`, st.options);
      const st_teks = plat(st.prompt) + plat(st.note);
      kyk(`${naam}.stap${i + 1}`, !/undefined|NaN/.test(st_teks), `stukkende teks: ${st_teks.slice(0, 90)}`);
      kyk(`${naam}.stap${i + 1}`, !/\d\.\d/.test(st_teks), "desimale PUNT in 'n stap");
      kyk(`${naam}.stap${i + 1}`, !/-\d/.test(st_teks), `KOPPELTEKEN voor 'n syfer: ${st_teks.match(/.{0,12}-\d.{0,8}/)}`);
    });
  }

  if (q.type === "calcdo") {
    kyk(naam, !!q.goal, "calcdo sonder goal");
    kyk(naam, !!q.task, "calcdo sonder task");
    kontroleerDoel(naam, q);
  }
}

/* ---- 2 · meerkeuse-opsies ---- */
function kontroleerOpsies(naam, opsies) {
  kyk(naam, Array.isArray(opsies) && opsies.length >= 2, "minder as 2 opsies");
  if (!Array.isArray(opsies)) return;
  const reg = opsies.filter(o => o.correct).length;
  kyk(naam, reg === 1, `${reg} korrekte opsies (moet presies 1 wees)`);
  const etikette = opsies.map(o => plat(o.label).trim());
  kyk(naam, new Set(etikette).size === etikette.length, `dubbele opsie: ${etikette.join(" | ")}`);
  etikette.forEach(e => {
    kyk(naam, e !== "" && !/undefined|NaN/.test(e), `slegte opsie-etiket "${e}"`);
    kyk(naam, !/-\d/.test(e), `opsie met 'n koppelteken pleks van 'n minusteken: "${e}"`);
  });
}

/* ---- 3 · calcdo-doelwitte teen statlib ---- */
function kontroleerDoel(naam, q) {
  const g = q.goal;
  if (g.type !== "stat") return;
  const d = q.setup && q.setup.data;
  kyk(naam, Array.isArray(d) && d.length > 0, "stat-doelwit sonder vooraf-gelaaide data");
  if (!d) return;

  const s = sortAsc(d), k = quartilesExclusive(s);
  const verwag = {
    n: d.length, "x̄": mean(d), minX: s[0], maxX: s[s.length - 1],
    Q1: k.q1, med: k.med, Q3: k.q3, "Σx": d.reduce((a, b) => a + b, 0),
  }[g.tok];

  kyk(naam, verwag != null, `onbekende token ${g.tok}`);
  if (verwag == null) return;
  kyk(naam, Math.abs(verwag - g.value) < 1e-9,
      `${g.tok}: goal sê ${g.value}, statlib sê ${verwag}`);
}

/* ============================================================
   Rol elke vaardigheid
   ============================================================ */
console.log("\nRONDTE 1 — elke vaardigheid, 300 rolle elk\n");

const ROLLE = 300;
for (const [naam, gen] of Object.entries(ALLE_VAARDIGHEDE)) {
  let nulls = 0;
  for (let i = 0; i < ROLLE; i++) {
    const q = gen();
    if (!q) { nulls++; continue; }
    kontroleerVraag(naam, q);
  }
  kyk(naam, nulls === 0, `${nulls}/${ROLLE} rolle het null gegee`);
  console.log(`  · ${naam.padEnd(22)} ${nulls ? `${ROLLE - nulls}/${ROLLE}` : `${ROLLE}/${ROLLE}`}`);
}

/* ---- 4b · die redigeer-vraag moet ALTYD 'n egte verandering vra ---- */
console.log("\nVERANDER 'N WAARDE — vra dit ooit om iets na homself te verander?\n");
for (let i = 0; i < 2000; i++) {
  const q = ALLE_VAARDIGHEDE.veranderWaarde();
  const voor = q.setup.data, na = q.goal.expect;
  const verskil = voor.filter((v, k) => v !== na[k]).length;
  kyk("veranderWaarde", verskil === 1,
      `${verskil} rye verskil (moet presies 1 wees): ${voor} → ${na}`);
  kyk("veranderWaarde", q.goal.moetRedigeer === true, "moetRedigeer is nie aan nie");
}
console.log("  · 2000 rolle, elkeen verander presies een ry\n");

/* ---- 5 · uitskieters: stem die Ja/Nee met die werklike toets ooreen? ---- */
console.log("\nUITSKIETERS — die Ja/Nee teen die werklike grenstoets\n");
let ja = 0, nee = 0;
for (let i = 0; i < 400; i++) {
  const q = ALLE_VAARDIGHEDE.uitskieters();
  if (!q) continue;
  const laaste = q.steps[q.steps.length - 1];
  const antw = laaste.options.find(o => o.correct).label;
  antw === "Ja" ? ja++ : nee++;

  // herbou die getalle uit die prompt en toets self
  const p = plat(q.prompt).replace(/,/g, ".");
  const m = p.match(/Q1 = ([\d.]+) · Q3 = ([\d.]+) · maxX = ([\d.]+)/);
  kyk("uitskieters", !!m, `kon nie Q1/Q3/maxX uit die prompt lees nie: ${p.slice(0, 80)}`);
  if (!m) continue;
  const [q1, q3, maks] = m.slice(1).map(Number);
  const { upper } = outlierBounds(q1, q3);
  const behoortJa = maks > upper + 1e-9;
  kyk("uitskieters", (antw === "Ja") === behoortJa,
      `Q1=${q1} Q3=${q3} maks=${maks} → grens ${upper}: sê "${antw}"`);
}
kyk("uitskieters", ja > 40 && nee > 40, `nie albei uitkomste kom voor nie (Ja ${ja}, Nee ${nee})`);
console.log(`  · Ja ${ja}   ·   Nee ${nee}   (albei moet gereeld voorkom)`);

/* ---- 6 · die rondte self ---- */
console.log("\nDIE RONDTE — 200 keer gebou\n");
for (let i = 0; i < 200; i++) {
  const vrae = rondte1.bou();
  kyk("bou", vrae.length === rondte1.lengte, `${vrae.length} vrae, verwag ${rondte1.lengte}`);
  kyk("bou", vrae.every(Boolean), "'n null vraag in die rondte");
  kyk("bou", !vrae.some(q => q && q.geblok), "'n GEBLOKTE vraag het in die rondte beland");

  const t = vrae.map(q => q && q.type);
  kyk("bou", t.slice(0, 5).every(x => x === "calcdo"), `vraag 1–5 moet calcdo wees, kry ${t.slice(0, 5)}`);
  kyk("bou", t.slice(5, 9).every(x => x === "calcdo"), `vraag 6–9 moet aflees wees, kry ${t.slice(5, 9)}`);
  kyk("bou", t[9] === "steps", `vraag 10 moet 'n ketting wees, kry ${t[9]}`);
  kyk("bou", t[10] === "steps", `vraag 11 moet 'n ketting wees, kry ${t[10]}`);
  kyk("bou", t.slice(11).every(x => x === "mc"), `vraag 12–13 moet teorie wees, kry ${t.slice(11)}`);

  // vraag 5 is die redigeer-vraag, en dit MOET 'n egte redigering eis
  kyk("bou", vrae[4].goal && vrae[4].goal.type === "data" && vrae[4].goal.moetRedigeer === true,
      "vraag 5 moet die redigeer-vraag wees, met moetRedigeer aan");

  // vraag 6–9 moet ten minste een kwartiel bevat
  const kwart = vrae.slice(5, 9).some(q => ["Q1", "med", "Q3"].includes(q.goal && q.goal.tok));
  kyk("bou", kwart, "geen kwartiel-aflees in vraag 6–9 nie");

  // geen herhaalde aflees-vraag in dieselfde rondte
  const tokens = vrae.slice(5, 9).map(q => q.goal.tok);
  kyk("bou", new Set(tokens).size === 4, `herhaalde aflees: ${tokens}`);
}
console.log("  · 200 rondtes gebou\n");

/* ---- uitslag ---- */
console.log("─".repeat(52));
if (foute === 0) console.log(`✓ ALLES DEUR — ${toetse} kontroles, 0 foute`);
else console.log(`✗ ${foute} FOUTE uit ${toetse} kontroles`);
console.log("─".repeat(52) + "\n");
process.exit(foute === 0 ? 0 : 1);
