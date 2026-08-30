/* ============================================================
   VERIFY · RONDTE 4        node verify-r4.mjs
   ------------------------------------------------------------
   Megan se 2026-08-30 beslissing: Rondte 4 se data-vrae (1–7) is nou
   REGTE calcdo/steps-vrae, nie meerkeuse nie — die spel bestaan sodat
   hy die sakrekenaar OEFEN. Net die grafieke en teorie (8–13) bly mc.
   Drie lae:

     1. elke splinternuwe vaardigheid hier (nie hergebruik uit
        R1/R2/R3 nie — dit is nou net grafSirkelHoek,
        grafSirkelTerugwerkend en teorieSleutelvolgorde), 300
        rolle elk.
     2. Σfx/gemiddeld/mediaan-klas onafhanklik teen statlib self
        (bewys dat R2 se hergebruikte kettings reken wat hulle sê).
     3. die volle rondte, 300 keer gebou — bewys dat die DRAAD tussen
        r4 en die hergebruikte R1-/R2-/R3-vaardighede werk, dat die
        samestelling (2 calcdo + 2 steps + 1 calcdo + 2 steps + 4 mc +
        2 mc = 13) in die REGTE volgorde klop, en dat elke calcdo se
        doelwit self teen 'n onafhanklike herberekening waar is.
   ============================================================ */
import { sum, mean, sortAsc, quartilesExclusive, midpoint, groupedMean, medianClass } from "./js/statlib.js";
import { ALLE_VAARDIGHEDE, rondte4 } from "./js/rondes/r4-vraestel.js";

let foute = 0, toetse = 0;
const gesien = new Set();
const fout = (w, b) => {
  foute++;
  const k = w + "|" + String(b).slice(0, 60);
  if (gesien.has(k)) return;
  gesien.add(k); console.log(`  ✗ ${w}: ${b}`);
};
const kyk = (w, v, b) => { toetse++; if (!v) fout(w, b); };
const plat = h => String(h == null ? "" : h).replace(/<[^>]*>/g, " ");

/* Teks-hygiëne — geld vir ENIGE vraagtipe se prompt/task/hint/answerLabel,
   en vir elke stap se prompt/note in 'n steps-ketting. 'n SPASIE tussen
   elke veld — sonder dit skep 'n hint wat op 'n syfer eindig ("... ÷ 2.")
   plus 'n answerLabel wat met 'n syfer begin ("25") 'n vals "2.25"-treffer
   wat nêrens werklik bestaan nie. */
function kontroleerTeks(naam, teks) {
  kyk(naam, !/undefined|NaN|\[object/.test(teks), `stukkende teks: ${teks.slice(0, 90)}`);
  kyk(naam, !/\d\.\d/.test(teks), `desimale PUNT: ${teks.match(/\d\.\d+/)}`);
  kyk(naam, !/-\d/.test(teks), `KOPPELTEKEN voor 'n syfer (moet U+2212 wees): ${teks.match(/.{0,12}-\d.{0,8}/)}`);
}

function kontroleerOpsies(naam, opsies) {
  kyk(naam, Array.isArray(opsies) && opsies.length >= 2, "minder as 2 opsies");
  if (!Array.isArray(opsies)) return;
  kyk(naam, opsies.filter(o => o.correct).length === 1, "nie presies een korrekte opsie nie");
  const e = opsies.map(o => plat(o.label).trim());
  kyk(naam, new Set(e).size === e.length, `dubbele opsie: ${e.join(" | ")}`);
  e.forEach(x => {
    kyk(naam, x !== "" && !/undefined|NaN/.test(x), `slegte etiket "${x}"`);
    kyk(naam, !/-\d/.test(x), `koppelteken pleks van minusteken: "${x}"`);
  });
}

/* Die stat wat 'n calcdo-doelwit (goal.tok) BEHOORT te wees, onafhanklik
   herbereken uit die datastel wat setup.data ingee — nie uit die vraag se
   eie generator-logika nie. `waardes` is reeds UITGEPAK (elke x so dikwels
   as sy f, vir die gegroepeerde geval). */
function statVerwag(tok, waardes) {
  const s = sortAsc(waardes);
  if (tok === "n") return waardes.length;
  if (tok === "x̄") return mean(waardes);
  if (tok === "Σx") return sum(waardes);
  if (tok === "minX") return s[0];
  if (tok === "maxX") return s[s.length - 1];
  const kw = quartilesExclusive(s);
  if (tok === "Q1") return kw.q1;
  if (tok === "med") return kw.med;
  if (tok === "Q3") return kw.q3;
  return null;
}

/* 'n calcdo-vraag in Rondte 4 is altyd 'n aflees ("stat"-doelwit) met die
   data vooraf gelaai — nooit "clear"/"freq"/"statMode"/"data" nie, want
   dié behoort by R1/R2 se OPSTEL-vrae, nie by die vraestel-oefening nie.
   Die gegroepeerde een (Q5) se setup.data is {x, f}-pare met freq: true;
   die ongegroepeerde twee (Q1–2) se setup.data is 'n plat getallelys. */
function kontroleerCalcdoDoelwit(naam, q) {
  const su = q.setup, g = q.goal;
  kyk(naam, !!su && Array.isArray(su.data) && su.data.length > 0, "calcdo sonder 'n voorafgelaaide datastel (setup.data)");
  kyk(naam, !!g && g.type === "stat", `onverwagte doelwit-tipe "${g && g.type}" — Rondte 4 se calcdo-vrae is almal aflees`);
  if (!su || !Array.isArray(su.data) || su.data.length === 0 || !g || g.type !== "stat") return;

  const gegroepeerd = typeof su.data[0] === "object" && su.data[0] != null;
  if (gegroepeerd) {
    kyk(naam, su.freq === true, "gegroepeerde calcdo se setup.freq moet true wees");
    kyk(naam, su.data.every(d => d && typeof d.x === "number" && typeof d.f === "number"),
      "gegroepeerde calcdo se setup.data moet {x, f}-pare wees");
  } else {
    kyk(naam, su.data.every(x => typeof x === "number"), "ongegroepeerde calcdo se setup.data moet plat getalle wees");
  }

  const waardes = gegroepeerd ? su.data.flatMap(d => Array(Math.max(0, d.f | 0)).fill(d.x)) : su.data.slice();
  const verwag = statVerwag(g.tok, waardes);
  kyk(naam, verwag != null && Math.abs(verwag - g.value) < 1e-6,
    `calcdo-doelwit ${g.tok} = ${g.value}, onafhanklike herberekening gee ${verwag}`);
}

function kontroleerStapKetting(naam, q) {
  kyk(naam, Array.isArray(q.steps) && q.steps.length >= 2, "steps-ketting met te min stappe");
  if (!Array.isArray(q.steps)) return;
  q.steps.forEach((st, i) => {
    kontroleerOpsies(`${naam}.stap${i + 1}`, st.options);
    kontroleerTeks(`${naam}.stap${i + 1}`, plat(st.prompt) + " " + plat(st.note || ""));
  });
}

function kontroleerVraag(naam, q) {
  kyk(naam, q != null, "generator gee null");
  if (!q) return;
  kyk(naam, ["mc", "calcdo", "steps"].includes(q.type), `onbekende tipe "${q.type}"`);
  if (q.type === "mc") {
    kontroleerTeks(naam, plat(q.prompt) + " " + plat(q.hint) + " " + plat(q.answerLabel));
    kontroleerOpsies(naam, q.options);
  } else if (q.type === "calcdo") {
    kontroleerTeks(naam, plat(q.prompt) + " " + plat(q.task) + " " + plat(q.hint) + " " + plat(q.answerLabel));
    kontroleerCalcdoDoelwit(naam, q);
  } else if (q.type === "steps") {
    kontroleerTeks(naam, plat(q.prompt) + " " + plat(q.hint || ""));
    kontroleerStapKetting(naam, q);
  }
}

/* ---- 1 · elke splinternuwe vaardigheid (almal mc: sirkelhoek,
   terugwerkend, sleutelvolgorde) ---- */
console.log("\nRONDTE 4 — elke nuwe vaardigheid, 300 rolle elk\n");
for (const [naam, gen] of Object.entries(ALLE_VAARDIGHEDE)) {
  let nulls = 0;
  for (let i = 0; i < 300; i++) {
    const q = gen();
    if (!q) { nulls++; continue; }
    kontroleerVraag(naam, q);
  }
  kyk(naam, nulls === 0, `${nulls}/300 rolle gee null`);
  console.log(`  · ${naam.padEnd(22)} ${300 - nulls}/300`);
}

/* ---- 2 · gemiddeldeVanKlasse-tipe berekeninge teen statlib self ---- */
console.log("\nΣFX / GEMIDDELD / MEDIAAN-KLAS — teen statlib self\n");
for (let i = 0; i < 500; i++) {
  const ks = Array.from({ length: 4 + (i % 2) }, (_, k) => ({ lower: k * 10, upper: (k + 1) * 10, freq: 2 + ((i * 7 + k * 3) % 13) }));
  const { mean: gem, fx, n } = groupedMean(ks);
  const handFx = ks.reduce((s, k) => s + k.freq * midpoint(k), 0);
  const handN = ks.reduce((s, k) => s + k.freq, 0);
  kyk("groupedMean", Math.abs(fx - handFx) < 1e-9, `Σfx: ${fx} teenoor met die hand ${handFx}`);
  kyk("groupedMean", n === handN, `n: ${n} teenoor met die hand ${handN}`);
  kyk("groupedMean", Math.abs(gem - handFx / handN) < 1e-9, `gemiddeld klop nie: ${gem}`);

  const trefKlas = medianClass(ks);
  let cum = 0, verwag = ks[ks.length - 1];
  for (const k of ks) { cum += k.freq; if (cum >= handN / 2) { verwag = k; break; } }
  kyk("medianClass", trefKlas === verwag, `mediaan-klas stem nie ooreen nie`);
}
console.log("  · 500 stelle, Σfx/n/gemiddeld/mediaan-klas klop met 'n onafhanklike herberekening\n");

/* ---- 3 · die rondte self — 13 vrae, in hierdie VASTE blok-volgorde ---- */
console.log("DIE RONDTE — 300 keer gebou\n");
const VERWAGTE_TIPES = [
  "calcdo", "calcdo",              // 1–2 · ongegroepeer aflees
  "steps", "steps",                // 3–4 · ongegroepeer kettings
  "calcdo",                        // 5   · gegroepeer aflees
  "steps", "steps",                // 6–7 · gegroepeer kettings
  "mc", "mc", "mc", "mc",          // 8–11 · grafieke
  "mc", "mc",                      // 12–13 · teorie
];
const BLOK_NAAM = k =>
  k < 2 ? "1–2 ongegroepeer calcdo" : k < 4 ? "3–4 ongegroepeer steps"
  : k === 4 ? "5 gegroepeer calcdo" : k < 7 ? "6–7 gegroepeer steps"
  : k < 11 ? "8–11 grafieke mc" : "12–13 teorie mc";

for (let i = 0; i < 300; i++) {
  const v = rondte4.bou();
  kyk("bou", v.length === rondte4.lengte, `${v.length} vrae, verwag ${rondte4.lengte}`);
  kyk("bou", v.every(Boolean), "'n null vraag");
  v.forEach((q, k) => {
    kyk(`bou.vraag${k + 1}`, !!q && q.type === VERWAGTE_TIPES[k],
      `vraag ${k + 1} is "${q && q.type}", verwag "${VERWAGTE_TIPES[k]}" (blok ${BLOK_NAAM(k)})`);
    kontroleerVraag(`bou.vraag${k + 1}`, q);
  });
}
console.log("  · 300 rondtes gebou, elkeen 13 vrae in die regte blokke (2 calcdo + 2 steps + 1 calcdo + 2 steps + 4 mc + 2 mc)\n");

/* ---- 4 · die korrekte opsie se posisie wissel (mc-vrae — calcdo/steps
   se "korrekte opsie" is nie 'n enkele top-vlak veld nie) ---- */
console.log("DIE KORREKTE OPSIE SE POSISIE WISSEL (mc-vrae)\n");
const posisies = new Set();
for (let i = 0; i < 300; i++) {
  const v = rondte4.bou();
  v.filter(q => q.type === "mc").forEach(q => posisies.add(q.options.findIndex(o => o.correct)));
}
kyk("skommel", posisies.size > 1, `die korrekte opsie staan altyd op dieselfde plek: ${[...posisies]}`);
console.log(`  · korrekte opsie is op posisies ${[...posisies].sort().join(", ")} gesien\n`);

console.log("─".repeat(52));
console.log(foute === 0 ? `✓ ALLES DEUR — ${toetse} kontroles, 0 foute`
                        : `✗ ${foute} FOUTE uit ${toetse} kontroles`);
console.log("─".repeat(52) + "\n");
process.exit(foute === 0 ? 0 : 1);
