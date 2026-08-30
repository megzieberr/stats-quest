/* ============================================================
   VERIFY · RONDTE 3        node verify-r3.mjs
   ------------------------------------------------------------
   By 'n grafiek-rondte is die gevaarlike fout nie 'n verkeerde
   antwoord nie — dis 'n antwoord wat reg is terwyl die TEKENING iets
   anders wys. Daarom vertaal ons hier die PIKSELS terug na waardes
   (meetStaaf / meetLyn / meetSektore) en vergelyk dít met wat die
   vraag beweer.

   'n Staaf wat 45 moet wees, moet op 45 lees. Anders is die vraag
   onbeantwoordbaar en die leerder dink dis hy wat verkeerd is.
   ============================================================ */
import { sortAsc, quartilesExclusive } from "./js/statlib.js";
import { computeBox, computeHist } from "./js/engine/stats-graph.js";
import { meetStaaf, meetLyn, meetSektore, meetDubbelStaaf, bouStamBlaar, graad9Stap } from "./js/engine/g9-grafieke.js";
import { ALLE_VAARDIGHEDE, rondte3, staafData, lynData, dstaafData } from "./js/rondes/r3-grafieke.js";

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

/* ---- 1 · elke vraag is heel ---- */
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
  /* 'n grafiekvraag SONDER 'n grafiek is 'n raaiskoot */
  if (["staafLees", "lynLees", "dstaafVerskil", "stamBlaarLees", "histogramModaal",
       "boksSnorLees", "sirkelGrootste", "persentasieToename", "boksSnorIkv"].includes(naam)) {
    kyk(naam, !!q.graaf && q.graaf.length > 50, "geen grafiek geteken nie");
    kyk(naam, !/undefined|NaN/.test(q.graaf), "die SVG self bevat NaN of undefined");
  }
}

console.log("\nRONDTE 3 — elke vaardigheid, 300 rolle elk\n");
for (const [naam, gen] of Object.entries(ALLE_VAARDIGHEDE)) {
  let nulls = 0;
  for (let i = 0; i < 300; i++) {
    const q = gen();
    if (!q) { nulls++; continue; }
    kontroleerVraag(naam, q);
  }
  kyk(naam, nulls === 0, `${nulls}/300 rolle gee null`);
  console.log(`  · ${naam.padEnd(20)} ${300 - nulls}/300`);
}

/* ============================================================
   2 · DIE TEKENINGE MEET WAT HULLE BEWEER
   ============================================================ */
console.log("\nDIE TEKENINGE — pikselhoogtes terug na waardes vertaal\n");

/* staaf: elke staaf se boonste rand moet op sy eie waarde lees */
for (let i = 0; i < 400; i++) {
  const d = { kategorieë: Array.from({ length: 5 }, (_, k) => ({ naam: "K" + k, waarde: 3 + ((i * 7 + k * 5) % 40) })) };
  const g = meetStaaf(d);
  g.stawe.forEach(b => {
    const terug = g.sy.toVal(b.yTop);
    kyk("meetStaaf", Math.abs(terug - b.waarde) < 0.02, `staaf ${b.naam}: ${b.waarde} lees as ${terug.toFixed(2)}`);
    kyk("meetStaaf", b.h >= 0, `staaf ${b.naam} het 'n negatiewe hoogte`);
    kyk("meetStaaf", b.waarde <= g.yAs.max + 1e-9, `staaf ${b.naam} steek bo die as uit`);
  });
  /* die GAPING is die hele punt van 'n staafgrafiek */
  kyk("meetStaaf", g.gaping > 0 && g.stawe[1].x > g.stawe[0].x + g.stawe[0].w,
      "die stawe raak aan mekaar — 'n staafgrafiek moet gapings hê");
}
console.log("  · staaf: 400 stelle, elke staaf lees sy eie waarde terug");

/* lyn: elke punt moet op sy waarde lê, en die volgorde moet van links na regs loop */
for (let i = 0; i < 400; i++) {
  const d = { punte: Array.from({ length: 6 }, (_, k) => ({ naam: "M" + k, waarde: 4 + ((i * 3 + k * 11) % 30) })) };
  const g = meetLyn(d);
  g.pxPunte.forEach(p => {
    const terug = g.sy.toVal(p.y);
    kyk("meetLyn", Math.abs(terug - p.waarde) < 0.02, `punt ${p.naam}: ${p.waarde} lees as ${terug.toFixed(2)}`);
  });
  for (let k = 1; k < g.pxPunte.length; k++) {
    kyk("meetLyn", g.pxPunte[k].x > g.pxPunte[k - 1].x, "die punte loop nie van links na regs nie");
  }
}
console.log("  · lyn: 400 stelle, elke punt lees sy eie waarde terug");

/* sirkel: die hoeke moet presies 360° optel en die dele moet klop */
for (let i = 0; i < 400; i++) {
  const freqs = [3 + i % 9, 5 + i % 7, 2 + i % 11, 8 + i % 5];
  const sek = meetSektore({ sektore: freqs.map((f, k) => ({ naam: "S" + k, freq: f })) });
  const som = sek.reduce((s, x) => s + x.hoek, 0);
  kyk("meetSektore", Math.abs(som - 360) < 1e-6, `hoeke tel op tot ${som}, nie 360 nie`);
  const totaal = freqs.reduce((a, b) => a + b, 0);
  sek.forEach((s, k) => kyk("meetSektore", Math.abs(s.hoek - freqs[k] / totaal * 360) < 1e-9,
    `sektor ${k} se hoek klop nie met sy frekwensie nie`));
  /* die sektore moet aanmekaar loop, sonder gaping of oorvleueling */
  for (let k = 1; k < sek.length; k++) {
    kyk("meetSektore", Math.abs(sek[k].van - sek[k - 1].tot) < 1e-9, "'n gaping of oorvleueling tussen sektore");
  }
}
console.log("  · sirkel: 400 stelle, hoeke tel tot 360° en sluit aanmekaar");

/* dubbelstaaf: die twee stawe van 'n paar mag nooit oorvleuel nie */
for (let i = 0; i < 300; i++) {
  const ks = Array.from({ length: 4 }, (_, k) => ({ naam: "M" + k, a: 10 + (i + k * 3) % 50, b: 10 + (i * 2 + k * 7) % 50 }));
  const g = meetDubbelStaaf({ kategorieë: ks, reeksA: "A", reeksB: "B" });
  g.stawe.forEach(b => {
    const terug = g.sy.toVal(b.yTop);
    kyk("meetDubbelStaaf", Math.abs(terug - b.waarde) < 0.02, `${b.naam}/${b.reeks}: ${b.waarde} lees as ${terug.toFixed(2)}`);
  });
  for (let k = 0; k < g.stawe.length; k += 2) {
    kyk("meetDubbelStaaf", g.stawe[k + 1].x >= g.stawe[k].x + g.stawe[k].w - 1e-9, "die twee stawe van 'n paar oorvleuel");
  }
}
console.log("  · dubbelstaaf: 300 stelle, geen oorvleueling, albei lees reg");

/* stam-en-blaar moet die oorspronklike getalle presies kan teruggee */
for (let i = 0; i < 400; i++) {
  const data = sortAsc(Array.from({ length: 11 }, (_, k) => 11 + (i * 5 + k * 13) % 78));
  const rye = bouStamBlaar(data);
  const terug = sortAsc(rye.flatMap(r => r.blare.map(b => r.stam * 10 + b)));
  kyk("bouStamBlaar", JSON.stringify(terug) === JSON.stringify(data),
      `terugbou gee ${terug} in plaas van ${data}`);
}
console.log("  · stam-en-blaar: 400 stelle bou presies die oorspronklike data terug\n");

/* ============================================================
   2b · NUWE VOORWAARDES — 2026-08-30-regstelling
   ------------------------------------------------------------ */
console.log("VEELVOUDE VAN DIE AS-STAP — staaf/dstaaf/lyn\n");

for (let i = 0; i < 300; i++) {
  const d = staafData();
  const maks = Math.max(...d.kategorieë.map(k => k.waarde));
  const stap = graad9Stap(maks);
  d.kategorieë.forEach(k => kyk("staafData-veelvoud", k.waarde % stap === 0,
    `${k.naam}: ${k.waarde} is nie 'n veelvoud van sy as-stap (${stap}) nie`));
}
for (let i = 0; i < 300; i++) {
  const d = lynData();
  const maks = Math.max(...d.punte.map(p => p.waarde));
  const stap = graad9Stap(maks);
  d.punte.forEach(p => kyk("lynData-veelvoud", p.waarde % stap === 0,
    `${p.naam}: ${p.waarde} is nie 'n veelvoud van sy as-stap (${stap}) nie`));
}
for (let i = 0; i < 300; i++) {
  const d = dstaafData();
  const maks = Math.max(...d.kategorieë.flatMap(k => [k.a, k.b]));
  const stap = graad9Stap(maks);
  d.kategorieë.forEach(k => {
    kyk("dstaafData-veelvoud", k.a % stap === 0, `${k.naam}/a: ${k.a} is nie 'n veelvoud van sy as-stap (${stap}) nie`);
    kyk("dstaafData-veelvoud", k.b % stap === 0, `${k.naam}/b: ${k.b} is nie 'n veelvoud van sy as-stap (${stap}) nie`);
  });
}
console.log("  · 300×3 datastelle, elke waarde is 'n veelvoud van sy grafiek se as-stap\n");

console.log("PERSENTASIETOENAME — 5 stappe, finale % is altyd 'n heelgetal\n");
for (let i = 0; i < 300; i++) {
  const q = ALLE_VAARDIGHEDE.persentasieToename();
  if (!q) continue;
  kyk("persentasieToename", Array.isArray(q.steps) && q.steps.length === 5, `${q.steps && q.steps.length} stappe, verwag 5`);
  const laaste = q.steps[q.steps.length - 1] && q.steps[q.steps.length - 1].note;
  const m = String(laaste).match(/=\s*<b>([^<%]+)%<\/b>/);
  kyk("persentasieToename", !!m, `geen % gevind in laaste stap se note: ${laaste}`);
  if (m) kyk("persentasieToename", !m[1].includes(","), `finale persentasie is nie 'n heelgetal nie: ${m[1]}%`);
}
console.log("  · 300 rolle, elke ketting het 5 stappe en 'n heelgetal-persentasie\n");

console.log("DSTAAFVERSKIL — 3-stap ketting, laaste antwoord is |a − b|\n");
for (let i = 0; i < 300; i++) {
  const q = ALLE_VAARDIGHEDE.dstaafVerskil();
  if (!q) continue;
  kyk("dstaafVerskil", q.type === "steps", `tipe is "${q.type}", verwag steps`);
  if (q.type !== "steps" || !Array.isArray(q.steps) || q.steps.length !== 3) {
    fout("dstaafVerskil", `${q.steps && q.steps.length} stappe, verwag 3`);
    continue;
  }
  const getal = lbl => Number(String(lbl).replace(/\s/g, "").replace(",", ".").replace("−", "-"));
  const regA = getal((q.steps[0].options.find(o => o.correct) || {}).label);
  const regB = getal((q.steps[1].options.find(o => o.correct) || {}).label);
  const regVerskil = getal((q.steps[2].options.find(o => o.correct) || {}).label);
  kyk("dstaafVerskil", Math.abs(regVerskil - Math.abs(regA - regB)) < 0.01,
      `laaste stap se antwoord ${regVerskil} klop nie met |${regA} − ${regB}| nie`);
}
console.log("  · 300 kettings, elkeen se laaste antwoord is |a − b|\n");

/* ---- 3 · die rondte ---- */
console.log("DIE RONDTE — 200 keer gebou\n");
for (let i = 0; i < 200; i++) {
  const v = rondte3.bou();
  kyk("bou", v.length === rondte3.lengte, `${v.length} vrae, verwag ${rondte3.lengte}`);
  kyk("bou", v.every(Boolean), "'n null vraag");
  const t = v.map(q => q.type);
  kyk("bou", t.slice(0, 6).every(x => x === "mc"), `vraag 1–6 aflees, kry ${t.slice(0, 6)}`);
  kyk("bou", t.slice(6, 9).every(x => x === "steps"), `vraag 7–9 kettings, kry ${t.slice(6, 9)}`);
  kyk("bou", t.slice(9).every(x => x === "mc"), `vraag 10–13 teorie, kry ${t.slice(9)}`);
  const metGraaf = v.slice(0, 6).filter(q => q.graaf).length;
  kyk("bou", metGraaf === 6, `net ${metGraaf}/6 aflees-vrae het 'n grafiek`);
}
console.log("  · 200 rondtes gebou\n");

console.log("─".repeat(52));
console.log(foute === 0 ? `✓ ALLES DEUR — ${toetse} kontroles, 0 foute`
                        : `✗ ${foute} FOUTE uit ${toetse} kontroles`);
console.log("─".repeat(52) + "\n");
process.exit(foute === 0 ? 0 : 1);
