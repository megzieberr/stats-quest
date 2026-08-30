/* ============================================================
   RONDTE 4 · DIE VRAESTEL
   ------------------------------------------------------------
   Sy GEC-vraestel is 75 punte, ALLES meerkeuse. Hierdie rondte
   boots dit na: 13 vrae, deurmekaar uit al drie rondtes se werk.

   Megan se 2026-08-30 beslissing keer die ou "GEEN calcdo hier nie"-
   reël om: die spel bestaan sodat hy die sakrekenaar OEFEN, dus word
   die data-vrae (1–7) nou die REGTE ding — 'n calcdo met die datastel
   of frekwensietabel reeds ingetik (die aflees), plus stapkettings
   (die res van die metode: omvang, IKV, uitskieters, gegroepeerde
   gemiddeld, mediaan-klas, persentasie bo 'n grens). Net die grafieke
   en teorie (8–13) bly meerkeuse, soos voorheen. 'n Vrye sakrekenaar
   (die 🧮-knoppie in die kop-balk, js/app.js) is boonop op ELKE vraag
   in die app bereikbaar, nie net hier by 'n calcdo nie.

     vraag 1–2    ongegroepeer  calcdo — twee verskillende afleeswaardes
     vraag 3–4    ongegroepeer  stapkettings — omvang / IKV / uitskieters
     vraag 5      gegroepeer    calcdo — een afleeswaarde, tabel reeds in
     vraag 6–7    gegroepeer    stapkettings — gemiddeld / mediaan-klas / persentasie
     vraag 8–11   grafieke      (ongeraak — aflees, sirkelhoek, terugwerkend)
     vraag 12–13  teorie        (ongeraak — watter grafiek, watter sleutelvolgorde)

   Vrae 1–7 kom nie meer van plaaslike ong-/geg-generators nie — hulle
   IS R1 en R2 se reeds-geverifieerde aflees- en ketting-generators, hier
   ingevoer (reuse beteken reuse: die ou plaaslike meerkeuse-weergawes
   is geskrap, nie behou langs hulle nie — sien PROJECT-STATUS.md).
   Die grafieke-afleiers doen steeds die onderrig (PROJECT-PLAN.md §11):
   elke verkeerde opsie is 'n klassieke flater, nie 'n ewekansige getal
   nie. Waar 'n ander rondte se vraag al presies dieselfde ding doen —
   R3 se grafiek-aflees — word daardie generator hier hergebruik in
   plaas van dieselfde logika oor te tik.
   ============================================================ */
import { G, keuses, woordKeuses, randInt, pick, shuffled } from "./_gedeel.js";
import { tekenSirkel } from "../engine/g9-grafieke.js";
import { ALLE_VAARDIGHEDE as R1 } from "./r1-ongegroepeer.js";
import { ALLE_VAARDIGHEDE as R2 } from "./r2-gegroepeer.js";
import { ALLE_VAARDIGHEDE as R3 } from "./r3-grafieke.js";

/* ============================================================
   1. GRAFIEKE — meestal hergebruik uit R3, plus die sirkel se
      terugwerkende kant wat R3 nog nie het nie (R3 se sirkelHoek
      is 'n `steps`-ketting; hier moet alles een enkele mc wees).
   ============================================================ */

const VERVOER4 = ["Bus", "Stap", "Taxi", "Motor", "Fiets"];

function sirkelDataVir4() {
  const totaal = pick([60, 90, 120, 180]);
  const n = randInt(4, 5);
  const name = shuffled(VERVOER4).slice(0, n);
  for (let p = 0; p < 300; p++) {
    const dele = Array.from({ length: n }, () => randInt(1, 6));
    const som = dele.reduce((a, b) => a + b, 0);
    if (totaal % som !== 0) continue;
    const eenheid = totaal / som;
    const freqs = dele.map(d => d * eenheid);
    const hoeke = freqs.map(f => f / totaal * 360);
    if (!hoeke.every(h => Number.isInteger(h))) continue;
    if (new Set(freqs).size !== n) continue;
    return { sektore: name.map((naam, i) => ({ naam, freq: freqs[i] })), totaal };
  }
  return { sektore: name.map((naam, i) => ({ naam, freq: (i + 1) * 10 })), totaal: n * (n + 1) / 2 * 10 };
}

const grafSirkelHoek = () => {
  for (let poging = 0; poging < 80; poging++) {
    const d = sirkelDataVir4();
    const totaal = d.sektore.reduce((s, x) => s + x.freq, 0);
    const k = pick(d.sektore);
    const hoek = Math.round(k.freq / totaal * 360);
    const antw = keuses(hoek, [k.freq / totaal * 180, k.freq / totaal * 100, 360 - hoek]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Werk die sektorhoek vir <b>${k.naam}</b> uit.`
        + `<table class="dtab"><tr><th>Manier</th><th>Frekwensie</th></tr>`
        + d.sektore.map(s => `<tr><td>${s.naam}</td><td>${G(s.freq)}</td></tr>`).join("")
        + `<tr class="tot"><td>Totaal</td><td>${G(totaal)}</td></tr></table>`,
      options: antw,
      hint: "hoek = (frekwensie ÷ totaal) × 360°",
      answerLabel: `${G(hoek)}°`,
      solution: [{ s: `(${G(k.freq)} ÷ ${G(totaal)}) × 360° = ${G(hoek)}°` }],
    };
  }
  return null;
};

/* Die TERUGWERKENDE kant: gegee die hoek, kry die frekwensie terug. */
const grafSirkelTerugwerkend = () => {
  for (let poging = 0; poging < 80; poging++) {
    const d = sirkelDataVir4();
    const totaal = d.sektore.reduce((s, x) => s + x.freq, 0);
    const k = pick(d.sektore);
    const hoek = Math.round(k.freq / totaal * 360);
    if (hoek === 0) continue;
    const antw = keuses(k.freq, [totaal - k.freq, Math.round(hoek / 360 * 100), hoek]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Die sektor vir <b>${k.naam}</b> is <b>${G(hoek)}°</b> van die sirkelgrafiek. Die totaal is <b>${G(totaal)}</b>.`
        + `<table class="dtab"><tr><th>Manier</th><th>Frekwensie</th></tr>`
        + d.sektore.filter(s => s !== k).map(s => `<tr><td>${s.naam}</td><td>${G(s.freq)}</td></tr>`).join("")
        + `<tr><td>${k.naam}</td><td>?</td></tr>`
        + `<tr class="tot"><td>Totaal</td><td>${G(totaal)}</td></tr></table>`
        + `Wat is die frekwensie vir <b>${k.naam}</b>?`,
      options: antw,
      hint: "frekwensie = (hoek ÷ 360°) × totaal",
      answerLabel: G(k.freq),
      solution: [{ s: `(${G(hoek)} ÷ 360°) × ${G(totaal)} = ${G(k.freq)}` }],
    };
  }
  return null;
};

/* ============================================================
   2. TEORIE — watter grafiek, watter sleutelvolgorde is reg
   ------------------------------------------------------------
   Elke sleutelvolgorde is WOORDELIKS uit PROJECT-PLAN.md §4 (en
   PROJECT-STATUS.md se Sum-kieslys), nie uit geheue nie. Die
   afleiers is die tipiese flaters: verkeerde kieslysitem, oorgeslane
   stap, of (die klassieke) Σx as opsie 1 pleks van 2.
   ============================================================ */

const SLEUTEL_TAKE = [
  {
    taak: "Maak die sakrekenaar heeltemal skoon",
    reg: "SHIFT, 9, 3, =",
    ander: ["SHIFT, 9, 1, =", "MODE, 9, 3, =", "SHIFT, 7, 3, ="],
  },
  {
    taak: "Sit FREQ aan",
    reg: "SHIFT, MODE, ▼, 4 (STAT), 1 (ON)",
    ander: ["SHIFT, MODE, ▼, 4 (STAT), 2 (OFF)", "SHIFT, MODE, 4 (STAT), 1 (ON)", "MODE, 4 (STAT), 1 (ON)"],
  },
  {
    taak: "Gaan na STAT 1-VAR modus",
    reg: "MODE, 3 (STAT), 1 (1-VAR)",
    ander: ["SHIFT, 3 (STAT), 1 (1-VAR)", "MODE, 1 (STAT), 3 (1-VAR)", "MODE, 3 (STAT), 2 (1-VAR)"],
  },
  {
    taak: "Lees x̄ (die gemiddeld) af",
    reg: "SHIFT, 1 (STAT), 4 (Var), 2 (x̄)",
    ander: ["SHIFT, 1 (STAT), 4 (Var), 1 (n)", "SHIFT, 1 (STAT), 6 (MinMax), 2 (maxX)", "SHIFT, 1 (STAT), 3 (Sum), 2 (Σx)"],
  },
  {
    taak: "Lees Q1 af",
    reg: "SHIFT, 1 (STAT), 6 (MinMax), 3 (Q1)",
    ander: ["SHIFT, 1 (STAT), 6 (MinMax), 5 (Q3)", "SHIFT, 1 (STAT), 4 (Var), 3 (σx)", "SHIFT, 1 (STAT), 6 (MinMax), 4 (med)"],
  },
  {
    taak: "Lees Σx af",
    reg: "SHIFT, 1 (STAT), 3 (Sum), 2 (Σx)",
    ander: ["SHIFT, 1 (STAT), 3 (Sum), 1 (Σx²)", "SHIFT, 1 (STAT), 4 (Var), 1 (n)", "SHIFT, 1 (STAT), 6 (MinMax), 1 (minX)"],
  },
];

const teorieSleutelvolgorde = () => {
  const t = pick(SLEUTEL_TAKE);
  return {
    type: "mc",
    prompt: `Watter sleutelvolgorde is reg om te doen: "<b>${t.taak}</b>"?`,
    options: woordKeuses(t.reg, t.ander),
    hint: "Werk elke stap in jou kop na — begin by SHIFT of MODE, en kyk watter kieslysnommer volg.",
    answerLabel: t.reg,
    solution: [{ s: `${t.taak}: ${t.reg}` }],
  };
};

/* ============================================================
   DIE RONDTE
   ============================================================ */

/* 'n Ultra-veilige noodval — geen ewekansigheid nie, gebruik net as
   al die ander pogings in 'n poel misluk (behoort feitlik nooit). */
const noodval = () => ({
  type: "mc",
  prompt: "In watter volgorde staan die kwartiele op die MinMax-kieslys?",
  options: woordKeuses("1 minX, 2 maxX, 3 Q1, 4 med, 5 Q3", [
    "1 Q1, 2 med, 3 Q3, 4 minX, 5 maxX",
    "1 minX, 2 Q1, 3 med, 4 Q3, 5 maxX",
    "1 maxX, 2 minX, 3 Q3, 4 med, 5 Q1",
  ]),
  hint: "MinMax: 1 minX, 2 maxX, 3 Q1, 4 med, 5 Q3.",
  answerLabel: "1 minX, 2 maxX, 3 Q1, 4 med, 5 Q3",
  solution: [{ s: "Die volgorde op die kieslys is 1 minX, 2 maxX, 3 Q1, 4 med, 5 Q3." }],
});

function rol(...gens) {
  for (const g of gens) { const q = g(); if (q) return q; }
  return noodval();
}

/* R3.dstaafVerskil is sedert 2026-08-30 'n `steps`-ketting (lees-lees-trek af)
   en staan dus nie hier nie, al is dit nou geen probleem meer dat 'n steps-
   vraag in hierdie rondte beland nie (die "GEEN calcdo of steps"-reël is juis
   omgekeer) — dis eenvoudig al 'n R3-grafiekvraag wat elders (8–11 se GEEN-
   grafieke-oorvleuel-reël) sy plek het. Uitgehaal, nie vervang nie: die ander
   agt gee steeds volop variasie vir vraag 8–11. */
const GRAFIEKE_POEL = [
  R3.staafLees, R3.lynLees, R3.stamBlaarLees, R3.histogramModaal,
  R3.boksSnorLees, R3.sirkelGrootste, grafSirkelHoek, grafSirkelTerugwerkend,
];

/* Vraag 1–2: twee VERSKILLENDE afleeswaardes, elk 'n calcdo met die
   datastel reeds op die sakrekenaar (R1 se aflees-generators gee die
   vars datastel EN die volledige calcdo-vraag in een stap terug — hulle
   loop nooit leeg nie, so geen rol()-noodval nodig hier nie). */
const ONG_AFLEES_POEL = [
  R1.leesN, R1.leesSomX, R1.leesGemiddeld, R1.leesQ1,
  R1.leesMediaan, R1.leesQ3, R1.leesMin, R1.leesMaks,
];
/* Vraag 3–4: twee VERSKILLENDE stapkettings. Hierdie drie kán 'n poging
   leeg gee (te plat 'n IKV, geen uitskieter-kant nie …), dus loop hulle
   deur rol(). */
const ONG_KETTING_POEL = [R1.omvang, R1.ikv, R1.uitskieters];

/* Vraag 5: een afleeswaarde uit die frekwensietabel, tabel reeds ingetik. */
const GEG_AFLEES_POEL = [R2.leesNFrek, R2.leesSomFx, R2.leesGemiddeldFrek, R2.leesMediaanFrek];
/* Vraag 6–7: twee VERSKILLENDE stapkettings uit R2 se drie. */
const GEG_KETTING_POEL = [R2.gemiddeldeVanKlasse, R2.mediaanKlas, R2.persentasieBo];

/* Vir die toetsbank (verify-r4.mjs) — net die vaardighede wat hier
   splinternuut geskryf is. R1/R2/R3 se hergebruikte generators word reeds
   uitputtend deur verify-r1.mjs / verify-r2.mjs / verify-r3.mjs getoets;
   rondte4.bou() se eie toets bewys dat die DRAAD tussen die lêers werk. */
export const ALLE_VAARDIGHEDE = {
  grafSirkelHoek, grafSirkelTerugwerkend, teorieSleutelvolgorde,
};

export const rondte4 = {
  id: "r4",
  titel: "Vraestel",
  blurb: "13 vrae uit al drie rondtes deurmekaar, sakrekenaar byderhand — presies soos die regte GEC-vraestel.",
  lengte: 13,

  bou() {
    const vrae = [];

    // 1–2 · ongegroepeer, calcdo — twee verskillende afleeswaardes
    shuffled(ONG_AFLEES_POEL).slice(0, 2).forEach(g => vrae.push(g()));

    // 3–4 · ongegroepeer, stapkettings — twee verskillende uit omvang/IKV/uitskieters
    shuffled(ONG_KETTING_POEL).slice(0, 2).forEach(g => vrae.push(rol(g, ...ONG_KETTING_POEL)));

    // 5 · gegroepeer, calcdo — een afleeswaarde, frekwensietabel reeds ingetik
    vrae.push(pick(GEG_AFLEES_POEL)());

    // 6–7 · gegroepeer, stapkettings — twee verskillende uit gemiddeld/mediaan-klas/persentasie
    shuffled(GEG_KETTING_POEL).slice(0, 2).forEach(g => vrae.push(rol(g, ...GEG_KETTING_POEL)));

    // 8–11 · grafieke — vier uit agt, elkeen 'n ander soort
    shuffled(GRAFIEKE_POEL).slice(0, 4).forEach(g => vrae.push(rol(g, ...GRAFIEKE_POEL)));

    // 12–13 · teorie — altyd albei soorte
    vrae.push(R3.watterGrafiek());
    vrae.push(teorieSleutelvolgorde());

    return vrae;
  },
};
