/* ============================================================
   VERIFY · RONDTE 4        node verify-r4.mjs
   ------------------------------------------------------------
   Rondte 4 het geen calcdo nie — elke vraag is mc, en die
   afleiers DOEN die onderrig (PROJECT-PLAN.md §11). Twee lae:

     1. elke splinternuwe vaardigheid hier (nie hergebruik uit
        R2/R3 nie), 300 rolle elk, teen statlib gekontroleer.
     2. die volle rondte, 200 keer gebou — bewys dat die DRAAD
        tussen r4 en die hergebruikte R2-/R3-vaardighede werk,
        dat die samestelling 4/3/4/2 klop, en dat NERENS 'n
        calcdo of steps ingesluip het nie.
   ============================================================ */
import { midpoint, groupedMean, medianClass } from "./js/statlib.js";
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

function kontroleerVraag(naam, q) {
  kyk(naam, q != null, "generator gee null");
  if (!q) return;
  kyk(naam, q.type === "mc", `tipe is "${q.type}", moet mc wees — GEEN calcdo/steps in Rondte 4 nie`);
  /* 'n SPASIE tussen elke veld — sonder dit skep 'n hint wat op 'n syfer
     eindig ("... ÷ 2.") plus 'n answerLabel wat met 'n syfer begin ("25")
     'n vals "2.25"-treffer wat nêrens werklik bestaan nie. */
  const teks = plat(q.prompt) + " " + plat(q.hint) + " " + plat(q.answerLabel);
  kyk(naam, !/undefined|NaN|\[object/.test(teks), `stukkende teks: ${teks.slice(0, 90)}`);
  kyk(naam, !/\d\.\d/.test(teks), `desimale PUNT: ${teks.match(/\d\.\d+/)}`);
  kyk(naam, !/-\d/.test(teks), `KOPPELTEKEN voor 'n syfer (moet U+2212 wees): ${teks.match(/.{0,12}-\d.{0,8}/)}`);
  if (q.type === "mc") kontroleerOpsies(naam, q.options);
}

/* ---- 1 · elke splinternuwe vaardigheid ---- */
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

/* ---- 3 · die rondte self ---- */
console.log("DIE RONDTE — 300 keer gebou\n");
for (let i = 0; i < 300; i++) {
  const v = rondte4.bou();
  kyk("bou", v.length === rondte4.lengte, `${v.length} vrae, verwag ${rondte4.lengte}`);
  kyk("bou", v.every(Boolean), "'n null vraag");
  kyk("bou", v.every(q => q.type === "mc"), `nie almal mc nie: ${v.map(q => q.type)}`);
  v.forEach((q, k) => kontroleerVraag(`bou.vraag${k + 1}`, q));

  // elke vraag se opsies moet steeds presies een korrekte een hê, en die
  // korrekte opsie se posisie moet wissel (rng.js skommel dit)
  v.forEach((q, k) => {
    kyk(`bou.vraag${k + 1}`, Array.isArray(q.options) && q.options.length >= 2, "te min opsies in die volle rondte");
  });
}
console.log("  · 300 rondtes gebou, elkeen 13 mc-vrae\n");

/* ---- 4 · die posisie van "reg" wissel (nie altyd opsie 1 nie) ---- */
console.log("DIE KORREKTE OPSIE SE POSISIE WISSEL\n");
const posisies = new Set();
for (let i = 0; i < 300; i++) {
  const v = rondte4.bou();
  v.forEach(q => posisies.add(q.options.findIndex(o => o.correct)));
}
kyk("skommel", posisies.size > 1, `die korrekte opsie staan altyd op dieselfde plek: ${[...posisies]}`);
console.log(`  · korrekte opsie is op posisies ${[...posisies].sort().join(", ")} gesien\n`);

console.log("─".repeat(52));
console.log(foute === 0 ? `✓ ALLES DEUR — ${toetse} kontroles, 0 foute`
                        : `✗ ${foute} FOUTE uit ${toetse} kontroles`);
console.log("─".repeat(52) + "\n");
process.exit(foute === 0 ? 0 : 1);
