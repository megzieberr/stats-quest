/* ============================================================
   RONDTE 4 · DIE VRAESTEL
   ------------------------------------------------------------
   Sy GEC-vraestel is 75 punte, ALLES meerkeuse. Hierdie rondte
   boots dit na: 13 meerkeuse-vrae, deurmekaar uit al drie
   rondtes se werk. GEEN calcdo hier nie — op die regte vraestel
   het hy sy eie sakrekenaar langs hom, so hy doen die stappe
   self en kies net die antwoord.

     vraag 1–4    ongegroepeer  (aflees, omvang, IKV, uitskietergrense)
     vraag 5–7    gegroepeer    (n totaal, klas, middelpunt/wydte, Σfx/gemiddeld)
     vraag 8–11   grafieke      (aflees, sirkelhoek en die terugwerkende kant)
     vraag 12–13  teorie        (watter grafiek, watter sleutelvolgorde)

   Die afleiers doen die onderrig (PROJECT-PLAN.md §11): elke verkeerde
   opsie is 'n klassieke flater, nie 'n ewekansige getal nie. Waar 'n
   ander rondte se vraag al presies dieselfde ding meerkeuse doen —
   R2 se modale klas en klaswydte, R3 se grafiek-aflees — word daardie
   generator hier hergebruik in plaas van dieselfde logika oor te tik.
   ============================================================ */
import {
  mean, sortAsc, quartilesExclusive, outlierBounds, midpoint, groupedMean, medianClass,
} from "../statlib.js";
import { G, lys, datastel, keuses, woordKeuses, randInt, pick, shuffled } from "./_gedeel.js";
import { tekenSirkel } from "../engine/g9-grafieke.js";
import { ALLE_VAARDIGHEDE as R2 } from "./r2-gegroepeer.js";
import { ALLE_VAARDIGHEDE as R3 } from "./r3-grafieke.js";

/* ============================================================
   1. ONGEGROEPEER — aflees, omvang, IKV, uitskietergrense
   ============================================================ */

const ONG_STATS = [
  { tok: "n", naam: "n" },
  { tok: "x̄", naam: "die gemiddeld (x̄)" },
  { tok: "minX", naam: "minX" },
  { tok: "maxX", naam: "maxX" },
  { tok: "Q1", naam: "Q1" },
  { tok: "med", naam: "die mediaan (med)" },
  { tok: "Q3", naam: "Q3" },
];

/* Elke afleiersstel is 'n ANDER waarde uit dieselfde datastel — presies
   die flater van 'n verkeerde kieslysitem te lees, nie 'n ewekansige
   getal nie. */
const ongLeesStat = () => {
  for (let poging = 0; poging < 40; poging++) {
    const data = datastel(randInt(7, 9), 2, 20);
    const s = sortAsc(data), kw = quartilesExclusive(s);
    const waardes = { n: data.length, "x̄": mean(data), minX: s[0], maxX: s[s.length - 1], Q1: kw.q1, med: kw.med, Q3: kw.q3 };
    const keuse = pick(ONG_STATS);
    const reg = waardes[keuse.tok];
    const afleiers = {
      n: [data.length - 1, data.length + 1, Math.round(mean(data))],
      "x̄": [kw.med, kw.q1, kw.q3],
      minX: [s[1], kw.q1, s[s.length - 1]],
      maxX: [s[s.length - 2], kw.q3, s[0]],
      Q1: [kw.med, kw.q3, s[0]],
      med: [kw.q1, kw.q3, mean(data)],
      Q3: [kw.med, kw.q1, s[s.length - 1]],
    }[keuse.tok];
    const antw = keuses(reg, afleiers);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Jy het hierdie datastel op die sakrekenaar ingetik (STAT 1-VAR):<br><b>${lys(data)}</b><br>Wat is <b>${keuse.naam}</b>?`,
      options: antw,
      hint: keuse.tok === "med" ? "med sit by MinMax, nie by Var nie." : "Gaan deur SHIFT, 1 (STAT), dan Var of MinMax.",
      answerLabel: G(reg),
      solution: [{ s: `${keuse.naam} = ${G(reg)}` }],
    };
  }
  return null;
};

const ongOmvang = () => {
  for (let poging = 0; poging < 60; poging++) {
    const data = datastel(randInt(7, 9), 2, 20);
    const s = sortAsc(data), min = s[0], maks = s[s.length - 1];
    const { q1, q3 } = quartilesExclusive(s);
    const antw = keuses(maks - min, [q3 - q1, maks + min, min - maks]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `minX = ${G(min)} en maxX = ${G(maks)}. Wat is die <b>omvang</b> (variasiewydte)?`,
      options: antw,
      hint: "Omvang = maks − min.",
      answerLabel: G(maks - min),
      solution: [{ s: `${G(maks)} − ${G(min)} = ${G(maks - min)}` }],
    };
  }
  return null;
};

const ongIkv = () => {
  for (let poging = 0; poging < 60; poging++) {
    const data = datastel(randInt(8, 10), 2, 22);
    const s = sortAsc(data);
    const { q1, q3 } = quartilesExclusive(s);
    if (q3 - q1 < 1) continue;
    const antw = keuses(q3 - q1, [q1 - q3, q3 + q1, s[s.length - 1] - s[0]]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Q1 = ${G(q1)} en Q3 = ${G(q3)}. Wat is die <b>IKV</b> (inter-kwartiel variasiewydte)?`,
      options: antw,
      hint: "IKV = Q3 − Q1.",
      answerLabel: G(q3 - q1),
      solution: [{ s: `${G(q3)} − ${G(q1)} = ${G(q3 - q1)}` }],
    };
  }
  return null;
};

const ongUitskietergrense = () => {
  for (let poging = 0; poging < 80; poging++) {
    const data = datastel(randInt(8, 10), 3, 25);
    const s = sortAsc(data);
    const { q1, q3 } = quartilesExclusive(s);
    const { iqr: I, lower, upper } = outlierBounds(q1, q3);
    if (I < 1) continue;
    const kant = pick(["onder", "bo"]);
    if (kant === "onder") {
      const antw = keuses(lower, [q1 + 1.5 * I, q1 - I, q3 - 1.5 * I]);
      if (!antw) continue;
      return {
        type: "mc",
        prompt: `Q1 = ${G(q1)} en die IKV = ${G(I)}. Wat is die <b>onderste uitskietergrens</b>?`,
        options: antw,
        hint: "Onderste grens = Q1 − 1,5(IKV). Die 1,5 is altyd daar.",
        answerLabel: G(lower),
        solution: [{ s: `${G(q1)} − 1,5(${G(I)}) = ${G(lower)}` }],
      };
    }
    const antw = keuses(upper, [q3 - 1.5 * I, q3 + I, q1 + 1.5 * I]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Q3 = ${G(q3)} en die IKV = ${G(I)}. Wat is die <b>boonste uitskietergrens</b>?`,
      options: antw,
      hint: "Boonste grens = Q3 + 1,5(IKV). Die 1,5 is altyd daar.",
      answerLabel: G(upper),
      solution: [{ s: `${G(q3)} + 1,5(${G(I)}) = ${G(upper)}` }],
    };
  }
  return null;
};

/* ============================================================
   2. GEGROEPEER — n totaal, klas, middelpunt/wydte, Σfx/gemiddeld
   ------------------------------------------------------------
   R2.modaleKlasVraag en R2.klaswydte doen presies hierdie werk
   al — hulle word hergebruik, nie herskryf nie.
   ============================================================ */

function frekTabelVir4(rye = randInt(3, 4)) {
  const begin = randInt(2, 8);
  const waardes = Array.from({ length: rye }, (_, i) => begin + i);
  const freks = Array.from({ length: rye }, () => randInt(2, 9));
  return { waardes, freks };
}
function frekTabelHtmlVir4(t) {
  return `<table class="dtab"><tr><th>Waarde (x)</th>`
    + t.waardes.map(v => `<td>${G(v)}</td>`).join("") + `</tr><tr><th>Frekwensie (f)</th>`
    + t.freks.map(v => `<td>${G(v)}</td>`).join("") + `</tr></table>`;
}

function klasseVir4(aantal = randInt(4, 5)) {
  const w = 10;
  return Array.from({ length: aantal }, (_, i) => ({ lower: i * w, upper: (i + 1) * w, freq: randInt(2, 15) }));
}
const klasNaamVir4 = k => `${G(k.lower)} < x ≤ ${G(k.upper)}`;
function klasTabelVir4(ks) {
  return `<table class="dtab"><tr><th>Klasinterval</th><th>Frekwensie (f)</th></tr>`
    + ks.map(k => `<tr><td>${klasNaamVir4(k)}</td><td>${G(k.freq)}</td></tr>`).join("")
    + `<tr class="tot"><td>Totaal</td><td>${G(ks.reduce((s, k) => s + k.freq, 0))}</td></tr></table>`;
}

const gegNTotaal = () => {
  for (let poging = 0; poging < 40; poging++) {
    const t = frekTabelVir4();
    const n = t.freks.reduce((a, b) => a + b, 0);
    const antw = keuses(n, [t.waardes.length, Math.max(...t.freks), n - 1]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Die FREQ-kolom is aan. Jy tik hierdie tabel in en lees <b>n</b> af.${frekTabelHtmlVir4(t)}Wat is <b>n</b>?`,
      options: antw,
      hint: "n is die TOTALE frekwensie — al die f'e bymekaar, nie die aantal rye nie.",
      answerLabel: G(n),
      solution: [{ s: `${t.freks.map(v => G(v)).join(" + ")} = ${G(n)}` }],
    };
  }
  return null;
};

const gegMediaanKlas = () => {
  for (let poging = 0; poging < 60; poging++) {
    const ks = klasseVir4();
    const trefKlas = medianClass(ks);
    const ander = ks.filter(k => k !== trefKlas);
    if (ander.length < 3) continue;
    return {
      type: "mc",
      prompt: `Wat is die <b>mediaan-klas</b>?${klasTabelVir4(ks)}`,
      options: woordKeuses(klasNaamVir4(trefKlas), shuffled(ander).slice(0, 3).map(klasNaamVir4)),
      hint: "Tel die frekwensies op tot jy by die helfte van n kom — die klas waarin jy dan beland, is die mediaan-klas.",
      answerLabel: klasNaamVir4(trefKlas),
      solution: [{ s: `Die mediaan-klas is ${klasNaamVir4(trefKlas)}.` }],
    };
  }
  return null;
};

const gegKlasmiddelpunt = () => {
  for (let poging = 0; poging < 40; poging++) {
    const ks = klasseVir4();
    const k = pick(ks);
    const antw = keuses(midpoint(k), [k.lower, k.upper, k.lower + (k.upper - k.lower) * 2]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Wat is die <b>klasmiddelpunt</b> van ${klasNaamVir4(k)}?`,
      options: antw,
      hint: "Middelpunt = (ondergrens + bogrens) ÷ 2.",
      answerLabel: G(midpoint(k)),
      solution: [{ s: `(${G(k.lower)} + ${G(k.upper)}) ÷ 2 = ${G(midpoint(k))}` }],
    };
  }
  return null;
};

const gegSomfxGemiddeld = () => {
  for (let poging = 0; poging < 60; poging++) {
    const ks = klasseVir4();
    const { mean: gem, fx, n } = groupedMean(ks);
    const soort = pick(["fx", "gem"]);
    if (soort === "fx") {
      const antw = keuses(fx, [n, ks.reduce((s, k) => s + k.freq * k.upper, 0), ks.reduce((s, k) => s + midpoint(k), 0)]);
      if (!antw) continue;
      return {
        type: "mc",
        prompt: `Wat is <b>Σfx</b> vir hierdie tabel?${klasTabelVir4(ks)}`,
        options: antw,
        hint: "Σfx = elke klasmiddelpunt maal sy frekwensie, alles bymekaar.",
        answerLabel: G(fx),
        solution: [{ s: `Σfx = ${G(fx)}` }],
      };
    }
    const antw = keuses(gem, [fx / ks.length, ks.reduce((s, k) => s + midpoint(k), 0) / ks.length, n]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Wat is die <b>gemiddeld</b> (geskat) vir hierdie tabel?${klasTabelVir4(ks)}`,
      options: antw,
      hint: "Gemiddeld = Σfx ÷ n. Deel deur die TOTALE frekwensie, nie deur die aantal rye nie.",
      answerLabel: G(gem),
      solution: [{ s: `Σfx ÷ n = ${G(fx)} ÷ ${G(n)} = ${G(gem)}` }],
    };
  }
  return null;
};

/* ============================================================
   3. GRAFIEKE — meestal hergebruik uit R3, plus die sirkel se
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
   4. TEORIE — watter grafiek, watter sleutelvolgorde is reg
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

const GEGROEPEERD_POEL = [gegNTotaal, R2.modaleKlasVraag, gegMediaanKlas, R2.klaswydte, gegKlasmiddelpunt, gegSomfxGemiddeld];
const GRAFIEKE_POEL = [
  R3.staafLees, R3.dstaafVerskil, R3.lynLees, R3.stamBlaarLees, R3.histogramModaal,
  R3.boksSnorLees, R3.sirkelGrootste, grafSirkelHoek, grafSirkelTerugwerkend,
];

/* Vir die toetsbank (verify-r4.mjs) — net die vaardighede wat hier
   splinternuut geskryf is. R2/R3 se hergebruikte generators word reeds
   uitputtend deur verify-r2.mjs / verify-r3.mjs getoets; rondte4.bou()
   se eie toets bewys dat die DRAAD tussen die lêers werk. */
export const ALLE_VAARDIGHEDE = {
  ongLeesStat, ongOmvang, ongIkv, ongUitskietergrense,
  gegNTotaal, gegMediaanKlas, gegKlasmiddelpunt, gegSomfxGemiddeld,
  grafSirkelHoek, grafSirkelTerugwerkend, teorieSleutelvolgorde,
};

export const rondte4 = {
  id: "r4",
  titel: "Vraestel",
  blurb: "13 meerkeuse-vrae uit al drie rondtes deurmekaar — presies soos die regte GEC-vraestel.",
  lengte: 13,

  bou() {
    const vrae = [];

    // 1–4 · ongegroepeer — vaste vier, in hierdie volgorde (sagte begin:
    // eers 'n aflees-vraag, dan omvang, IKV, uitskietergrense)
    vrae.push(rol(ongLeesStat, ongOmvang));
    vrae.push(rol(ongOmvang, ongIkv));
    vrae.push(rol(ongIkv, ongUitskietergrense));
    vrae.push(rol(ongUitskietergrense, ongLeesStat));

    // 5–7 · gegroepeer — drie uit ses
    shuffled(GEGROEPEERD_POEL).slice(0, 3).forEach(g => vrae.push(rol(g, ...GEGROEPEERD_POEL)));

    // 8–11 · grafieke — vier uit nege, elkeen 'n ander soort
    shuffled(GRAFIEKE_POEL).slice(0, 4).forEach(g => vrae.push(rol(g, ...GRAFIEKE_POEL)));

    // 12–13 · teorie — altyd albei soorte
    vrae.push(R3.watterGrafiek());
    vrae.push(teorieSleutelvolgorde());

    return vrae;
  },
};
