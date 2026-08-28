/* ============================================================
   VERIFY · RONDTE 2        node verify-r2.mjs
   ------------------------------------------------------------
   Dieselfde soort kontrole as verify-r1.mjs, maar vir gegroepeerde
   data. Die twee dinge wat hier die maklikste stilweg verkeerd gaan:

     • n met FREQ aan is die TOTALE frekwensie, nie die aantal rye nie
     • die mediaan-klas-kortpad (lees med af, kyk in watter klas hy val)
       werk NET as med presies op 'n klasmiddelpunt land. Doen dit nie,
       is die vraag dubbelsinnig en mag dit nooit gerol word nie.
   ============================================================ */
import { mean, sortAsc, quartilesExclusive } from "./js/statlib.js";
import { ALLE_VAARDIGHEDE, rondte2 } from "./js/rondes/r2-gegroepeer.js";

let foute = 0, toetse = 0;
const gesien = new Set();
const fout = (waar, b) => {
  foute++;
  const k = waar + "|" + String(b).slice(0, 60);
  if (gesien.has(k)) return;
  gesien.add(k);
  console.log(`  ✗ ${waar}: ${b}`);
};
const kyk = (waar, v, b) => { toetse++; if (!v) fout(waar, b); };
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
  const teks = plat(q.prompt) + plat(q.hint) + plat(q.answerLabel);
  kyk(naam, !/undefined|NaN|\[object/.test(teks), `stukkende teks: ${teks.slice(0, 90)}`);
  kyk(naam, !/\d\.\d/.test(teks), `desimale PUNT: ${teks.match(/\d\.\d+/)}`);

  if (q.type === "mc") kontroleerOpsies(naam, q.options);
  if (q.type === "steps") q.steps.forEach((st, i) => {
    kontroleerOpsies(`${naam}.stap${i + 1}`, st.options);
    const t = plat(st.prompt) + plat(st.note);
    kyk(`${naam}.stap${i + 1}`, !/undefined|NaN/.test(t), `stukkend: ${t.slice(0, 80)}`);
    kyk(`${naam}.stap${i + 1}`, !/\d\.\d/.test(t), "desimale PUNT in 'n stap");
  });

  if (q.type === "calcdo") {
    kyk(naam, !!q.goal && !!q.task, "calcdo sonder goal of task");
    const g = q.goal;
    if (g.type === "stat") {
      const d = q.setup && q.setup.data;
      kyk(naam, Array.isArray(d) && d.length, "stat-doelwit sonder vooraf-gelaaide data");
      if (!d) return;
      /* pak die frekwensietabel uit en herbereken heeltemal onafhanklik */
      const uit = d.flatMap(r => Array(r.f).fill(r.x));
      const s = sortAsc(uit);
      const verwag = {
        n: uit.length, "x̄": mean(uit), minX: s[0], maxX: s[s.length - 1],
        med: quartilesExclusive(s).med, Q1: quartilesExclusive(s).q1, Q3: quartilesExclusive(s).q3,
        "Σx": uit.reduce((a, b) => a + b, 0),
      }[g.tok];
      kyk(naam, verwag != null, `onbekende token ${g.tok}`);
      if (verwag == null) return;
      kyk(naam, Math.abs(verwag - g.value) < 1e-9, `${g.tok}: goal ${g.value}, herberekening ${verwag}`);
      /* die val wat hierdie hele rondte oor gaan */
      if (g.tok === "n") kyk(naam, g.value !== d.length || d.length === uit.length,
        `n is as die AANTAL RYE (${d.length}) gestel, moes die totale frekwensie (${uit.length}) wees`);
    }
    if (g.type === "data" && g.freq) {
      kyk(naam, g.freq.length === g.expect.length, "freq en expect verskil in lengte");
      kyk(naam, g.freq.every(f => Number.isFinite(f) && f > 0), "'n frekwensie is nie 'n positiewe getal nie");
    }
  }
}

/* ---- elke vaardigheid ---- */
console.log("\nRONDTE 2 — elke vaardigheid, 300 rolle elk\n");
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

/* ---- die mediaan-klas-kortpad moet ALTYD ondubbelsinnig wees ---- */
console.log("\nMEDIAAN-KLAS — land med altyd presies op 'n klasmiddelpunt?\n");
for (let i = 0; i < 1500; i++) {
  const q = ALLE_VAARDIGHEDE.mediaanKlas();
  if (!q) { kyk("mediaanKlas", false, "null"); continue; }
  /* die regte klas uit stap 2, en die med uit stap 1 */
  const medEtiket = q.steps[0].options.find(o => o.correct).label;
  const klasEtiket = q.steps[1].options.find(o => o.correct).label;
  const med = Number(medEtiket.replace(",", "."));
  const m = klasEtiket.match(/([\d,]+) < x ≤ ([\d,]+)/);
  kyk("mediaanKlas", !!m, `kon die klas nie lees nie: ${klasEtiket}`);
  if (!m) continue;
  const lo = Number(m[1].replace(",", ".")), hi = Number(m[2].replace(",", "."));
  kyk("mediaanKlas", med === (lo + hi) / 2,
      `med ${med} is nie die middelpunt van ${lo}–${hi} nie`);
  /* die modale klas moet 'n ANDER antwoord wees, anders leer die vraag niks */
  const modEtiket = q.steps[2].options.find(o => o.correct).label;
  kyk("mediaanKlas", modEtiket !== klasEtiket,
      "die mediaan-klas en die modale klas is dieselfde — dan toets stap 3 niks");
}
console.log("  · 1500 rolle nagegaan\n");

/* ---- die rondte ---- */
console.log("DIE RONDTE — 200 keer gebou\n");
for (let i = 0; i < 200; i++) {
  const v = rondte2.bou();
  kyk("bou", v.length === rondte2.lengte, `${v.length} vrae, verwag ${rondte2.lengte}`);
  kyk("bou", v.every(Boolean), "'n null vraag");
  const t = v.map(q => q && q.type);
  kyk("bou", t.slice(0, 5).every(x => x === "calcdo"), `vraag 1–5 calcdo, kry ${t.slice(0, 5)}`);
  kyk("bou", t.slice(5, 9).every(x => x === "calcdo"), `vraag 6–9 aflees, kry ${t.slice(5, 9)}`);
  kyk("bou", t[9] === "steps" && t[10] === "steps", `vraag 10–11 kettings, kry ${t[9]}/${t[10]}`);
  kyk("bou", v[4].goal.moetRedigeer === true, "vraag 5 moet 'n egte redigering eis");
  const tok = v.slice(5, 9).map(q => q.goal.tok);
  kyk("bou", new Set(tok).size === 4, `herhaalde aflees: ${tok}`);
  kyk("bou", tok.includes("Σx") && tok.includes("n"), `Σfx en n moet altyd daar wees: ${tok}`);
  /* elke calcdo met vooraf-data moet FREQ aan hê — dis die hele rondte se punt */
  v.filter(q => q.setup && q.setup.data).forEach(q =>
    kyk("bou", q.setup.freq === true, "'n vooraf-gelaaide vraag het FREQ nie aan nie"));
}
console.log("  · 200 rondtes gebou\n");

console.log("─".repeat(52));
console.log(foute === 0 ? `✓ ALLES DEUR — ${toetse} kontroles, 0 foute`
                        : `✗ ${foute} FOUTE uit ${toetse} kontroles`);
console.log("─".repeat(52) + "\n");
process.exit(foute === 0 ? 0 : 1);
