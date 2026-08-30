/* ============================================================
   RONDTE 1 · ONGEGROEPEERDE DATA
   ------------------------------------------------------------
   Die frekwensiekolom bly AF. Los waardes in, alles van die
   sakrekenaar af gelees.

   DIE HELLING IS DIE BELANGRIKSTE DING HIER. Hy het hierdie werk
   vandag die eerste keer gesien en oorweldig gelyk. Daarom:

     vraag 1–3   één sleutelvolgorde, niks om te bereken nie
     vraag 4     tik die data in
     vraag 5     gaan terug en verander één waarde
     vraag 6–9   lees één ding af (data reeds ingetik vir hom)
     vraag 10–11 kettings — elke subvraag bly één stap
     vraag 12–13 teorie, meerkeuse soos die vraestel

   Die volgorde is VAS, nie geskommel nie — anders is die sagte begin
   nie meer 'n sagte begin nie.

   Wat op die sakrekenaar is en wat NIE:
     wél:  n, Σx, x̄, minX, maxX, Q1, med, Q3
     nie:  modus, omvang, IKV, die uitskietergrense
   Daardie tweede lys is presies waar leerders vashaak, en die rondte
   moet dit hardop sê.
   ============================================================ */
import { mean, sortAsc, quartilesExclusive, outlierBounds, mode } from "../statlib.js";
import { G, lys, datastel, keuses, woordKeuses, randInt, pick, shuffled } from "./_gedeel.js";

const kw = a => quartilesExclusive(sortAsc(a));

/* ============================================================
   1. OPSTEL — één sleutelvolgorde elk
   ============================================================ */

const maakSkoon = () => ({
  type: "calcdo",
  prompt: "Maak die sakrekenaar heeltemal skoon, sodat niks van 'n vorige som oorbly nie.",
  task: "Doen dit self op die sakrekenaar hieronder.",
  goal: { type: "clear" },
  hint: "Skoonmaak sit onder SHIFT 9 (CLR): druk SHIFT, dan 9, dan 3 (All), dan = om te bevestig.",
  answerLabel: "SHIFT, 9, 3, = ",
  solution: [
    { s: "Druk SHIFT en dan 9 — dit maak die CLR-kieslys oop." },
    { s: "Kies 3 (All)." },
    { s: "Druk = om “Reset All?” te bevestig." },
  ],
});

const freqAf = () => ({
  type: "calcdo",
  prompt: "Sit die frekwensiekolom (FREQ) <b>af</b>. By los waardes tik jy elke getal net een keer in.",
  task: "Werk deur die SETUP-kieslys op die sakrekenaar hieronder.",
  goal: { type: "freq", on: false },
  hint: "FREQ sit in SETUP: SHIFT, MODE, dan ▼ na die tweede bladsy, dan 4 (STAT), dan 2 (OFF).",
  answerLabel: "SHIFT, MODE, ▼, 4 (STAT), 2 (OFF)",
  solution: [
    { s: "Druk SHIFT, MODE om SETUP oop te maak." },
    { s: "Druk ▼ vir die tweede bladsy." },
    { s: "Kies 4 (STAT), dan 2 (OFF)." },
  ],
});

const statModus = () => ({
  type: "calcdo",
  prompt: "Sit die sakrekenaar in <b>STAT</b>-modus (1-VAR), gereed om 'n datastel in te tik.",
  task: "Gebruik die MODE-kieslys op die sakrekenaar hieronder.",
  goal: { type: "statMode" },
  hint: "MODE wys die lys modusse: MODE, dan 3 (STAT), dan 1 (1-VAR).",
  answerLabel: "MODE, 3 (STAT), 1 (1-VAR)",
  solution: [
    { s: "Druk MODE." },
    { s: "Kies 3 (STAT)." },
    { s: "Kies 1 (1-VAR) — nou kan jy die data intik." },
  ],
});

/* ============================================================
   2. DATA INTIK
   ============================================================ */

const leesIn = () => {
  const data = datastel(randInt(6, 8), 2, 20);
  return {
    type: "calcdo",
    prompt: `Tik hierdie datastel op die sakrekenaar in:<br><b>${lys(data)}</b>`,
    task: "Gaan eers na 1-VAR, tik dan elke waarde in. Dit is klaar sodra al die getalle in is.",
    goal: { type: "data", expect: data },
    hint: "MODE, 3, 1 vir 1-VAR. Tik 'n waarde en druk = om na die volgende ry te sak. Herhaal vir elke getal.",
    answerLabel: `MODE, 3, 1 → tik ${lys(data)}, elkeen gevolg deur =`,
    solution: [
      { s: "MODE, 3 (STAT), 1 (1-VAR) maak die datatabel oop." },
      { s: "Tik die eerste waarde en druk = om 'n ry af te sak." },
      { s: "Hou aan tot elke waarde in is." },
    ],
  };
};

/* ============================================================
   3. AFLEES — data is reeds vir hom ingetik
   ------------------------------------------------------------
   `setup: { data }` laai die stel vooraf, sodat die vraag oor die
   AFLEES-volgorde gaan en nie weer oor die intik nie.
   ============================================================ */

function aflees({ tok, naam, wat, menu, item, waarde, wenkExtra = "" }) {
  return () => {
    const data = datastel(randInt(7, 9), 2, 18);
    const v = waarde(data);
    const pad = menu === "Var"
      ? `SHIFT, 1 (STAT), 4 (Var), ${item}`
      : `SHIFT, 1 (STAT), 6 (MinMax), ${item}`;
    return {
      type: "calcdo",
      setup: { data },
      prompt: `Die data <b>${lys(data)}</b> is reeds ingetik. Lees <b>${naam}</b> af — ${wat}.`,
      task: `Gebruik die STAT → ${menu}-kieslys op die sakrekenaar hieronder.`,
      goal: { type: "stat", tok, value: v, tol: 1e-9 },
      hint: `${pad}, dan =.${wenkExtra}`,
      answerLabel: `${naam} = ${G(v)}`,
      solution: [
        { s: "Druk SHIFT, 1 om die STAT-kieslys oop te maak." },
        { s: `Kies ${menu === "Var" ? "4 (Var)" : "6 (MinMax)"}, dan ${item}.` },
        { s: "Druk = om die waarde te wys." },
      ],
    };
  };
}

const leesN = aflees({
  tok: "n", naam: "n", wat: "hoeveel waardes daar is",
  menu: "Var", item: "1 (n)", waarde: d => d.length,
});

const leesGemiddeld = aflees({
  tok: "x̄", naam: "die gemiddeld (x̄)", wat: "die som gedeel deur die aantal",
  menu: "Var", item: "2 (x̄)", waarde: d => mean(d),
});

const leesMin = aflees({
  tok: "minX", naam: "minX", wat: "die kleinste waarde",
  menu: "MinMax", item: "1 (minX)", waarde: d => sortAsc(d)[0],
});

const leesMaks = aflees({
  tok: "maxX", naam: "maxX", wat: "die grootste waarde",
  menu: "MinMax", item: "2 (maxX)", waarde: d => sortAsc(d)[d.length - 1],
});

const leesQ1 = aflees({
  tok: "Q1", naam: "Q1", wat: "die eerste kwartiel",
  menu: "MinMax", item: "3 (Q1)", waarde: d => kw(d).q1,
});

const leesMediaan = aflees({
  tok: "med", naam: "die mediaan", wat: "die middelste waarde — ook Q2",
  menu: "MinMax", item: "4 (med)", waarde: d => kw(d).med,
  wenkExtra: " Let op: die mediaan is <b>med</b> in die MinMax-kieslys, nie in Var nie.",
});

const leesQ3 = aflees({
  tok: "Q3", naam: "Q3", wat: "die derde kwartiel",
  menu: "MinMax", item: "5 (Q3)", waarde: d => kw(d).q3,
});

/* ============================================================
   4. KETTINGS — elke subvraag is presies ÉÉN stap
   ============================================================ */

const omvang = () => {
  for (let poging = 0; poging < 60; poging++) {
    const data = datastel(randInt(7, 9), 2, 20);
    const s = sortAsc(data), min = s[0], maks = s[s.length - 1];
    const { q1, q3 } = kw(data);
    const antw = keuses(maks - min, [q3 - q1, maks + min, min - maks]);
    if (!antw) continue;
    return {
      type: "steps",
      prompt: `Jy het hierdie van die sakrekenaar afgelees:<br><b>minX = ${G(min)}</b> &nbsp;·&nbsp; <b>maxX = ${G(maks)}</b>`,
      hint: "Omvang (variasiewydte) = grootste waarde − kleinste waarde.",
      steps: [
        {
          prompt: "Watter bewerking gee die <b>omvang</b>?",
          options: woordKeuses("maks − min", ["min − maks", "maks + min", "(maks + min) ÷ 2"]),
          note: "Omvang = maks − min. Daar is <b>geen omvang-knoppie</b> op die sakrekenaar nie — jy lees minX en maxX af en trek self af.",
        },
        {
          prompt: `Bereken die omvang.`,
          options: antw,
          note: `Omvang = ${G(maks)} − ${G(min)} = <b>${G(maks - min)}</b>`,
        },
      ],
    };
  }
  return null;
};

const ikv = () => {
  for (let poging = 0; poging < 60; poging++) {
    const data = datastel(randInt(8, 10), 2, 22);
    const s = sortAsc(data), min = s[0], maks = s[s.length - 1];
    const { q1, q3 } = kw(data);
    if (q3 - q1 < 1) continue;                       // te plat om leesbaar te wees
    const antw = keuses(q3 - q1, [q1 - q3, q3 + q1, maks - min]);
    if (!antw) continue;
    return {
      type: "steps",
      prompt: `Jy het hierdie van die sakrekenaar afgelees:<br><b>Q1 = ${G(q1)}</b> &nbsp;·&nbsp; <b>Q3 = ${G(q3)}</b>`,
      hint: "IKV = inter-kwartiel variasiewydte = Q3 − Q1.",
      steps: [
        {
          prompt: "Watter bewerking gee die <b>IKV</b>?",
          options: woordKeuses("Q3 − Q1", ["Q1 − Q3", "Q3 + Q1", "maks − min"]),
          note: "IKV = Q3 − Q1. Dit is die wydte van die middelste 50% van die data.",
        },
        {
          prompt: "Bereken die IKV.",
          options: antw,
          note: `IKV = ${G(q3)} − ${G(q1)} = <b>${G(q3 - q1)}</b>`,
        },
      ],
    };
  }
  return null;
};

const uitskieters = () => {
  for (let poging = 0; poging < 120; poging++) {
    /* Ons wil ongeveer die helfte van die tyd 'n EGTE uitskieter hê, sodat
       die antwoord op die laaste stap nie altyd "Ja" is nie. Die grense word
       NÁ die inspuiting bereken — die uitskieter skuif self vir Q1 en Q3. */
    const wilUitskieter = Math.random() < 0.5;
    const basis = datastel(randInt(8, 10), 5, 20);
    const data = wilUitskieter ? [...basis, randInt(60, 95)] : [...basis, randInt(5, 20)];

    const s = sortAsc(data), maks = s[s.length - 1];
    const { q1, q3 } = kw(data);
    const { iqr: I, lower, upper } = outlierBounds(q1, q3);
    if (I < 1) continue;

    const isUit = maks > upper;
    if (isUit !== wilUitskieter) continue;           // die inspuiting het nie gedoen wat ons wou nie

    const kIkv   = keuses(I, [q3 + q1, q1 - q3, maks - s[0]]);
    const kOnder = keuses(lower, [q1 + 1.5 * I, q1 - I, q3 - 1.5 * I]);
    const kBo    = keuses(upper, [q3 - 1.5 * I, q3 + I, q1 + 1.5 * I]);
    if (!kIkv || !kOnder || !kBo) continue;

    return {
      type: "steps",
      prompt: `Van die sakrekenaar af: <b>Q1 = ${G(q1)}</b> · <b>Q3 = ${G(q3)}</b> · <b>maxX = ${G(maks)}</b>.<br>`
            + `Is <b>${G(maks)}</b> 'n uitskieter?`,
      hint: "Werk die IKV uit, dan die twee grense: Q1 − 1,5(IKV) en Q3 + 1,5(IKV). Enigiets buite daardie twee is 'n uitskieter.",
      steps: [
        {
          prompt: "Eers die <b>IKV</b>. Wat is dit?",
          options: kIkv,
          note: `IKV = Q3 − Q1 = ${G(q3)} − ${G(q1)} = <b>${G(I)}</b>`,
        },
        {
          prompt: "Watter formule gee die <b>onderste</b> grens?",
          options: woordKeuses("Q1 − 1,5(IKV)", ["Q1 + 1,5(IKV)", "Q3 − 1,5(IKV)", "Q1 − IKV"]),
          note: "Onderste grens = Q1 − 1,5(IKV). Die 1,5 is altyd daar.",
        },
        {
          prompt: "Bereken die <b>onderste</b> grens.",
          options: kOnder,
          note: `${G(q1)} − 1,5(${G(I)}) = <b>${G(lower)}</b>`,
        },
        {
          prompt: "Bereken die <b>boonste</b> grens: Q3 + 1,5(IKV).",
          options: kBo,
          note: `${G(q3)} + 1,5(${G(I)}) = <b>${G(upper)}</b>`,
        },
        {
          prompt: `Die grense is ${G(lower)} en ${G(upper)}. Is <b>${G(maks)}</b> 'n uitskieter?`,
          options: woordKeuses(isUit ? "Ja" : "Nee", [isUit ? "Nee" : "Ja"]),
          note: isUit
            ? `${G(maks)} is groter as ${G(upper)}, dus is dit 'n <b>uitskieter</b>.`
            : `${G(maks)} lê tussen ${G(lower)} en ${G(upper)}, dus is dit <b>nie</b> 'n uitskieter nie.`,
        },
      ],
    };
  }
  return null;
};

/* ============================================================
   5. TEORIE — meerkeuse, soos die vraestel
   ============================================================ */

const populasieSteekproef = () => {
  const g = pick([
    { s: "Al 812 leerders in die skool se lengtes word gemeet.", a: "Populasie" },
    { s: "40 van die skool se 812 leerders word gevra hoe laat hulle opstaan.", a: "Steekproef" },
    { s: "Elke Graad 9-leerder in die land skryf die vraestel.", a: "Populasie" },
    { s: "Die onderwyser vra 20 uit die 150 Graad 9's oor hulle gunsteling sport.", a: "Steekproef" },
  ]);
  return {
    type: "mc",
    prompt: `${g.s}<br>Is dit 'n <b>populasie</b> of 'n <b>steekproef</b>?`,
    options: woordKeuses(g.a, [g.a === "Populasie" ? "Steekproef" : "Populasie"]),
    hint: "Populasie = AL die elemente, die hele groep. Steekproef = 'n deel van die populasie.",
    answerLabel: g.a,
    solution: [{ s: g.a === "Populasie" ? "Die hele groep word ingesluit, dus 'n populasie." : "Net 'n deel van die groep word gevra, dus 'n steekproef." }],
  };
};

const kwalKwant = () => {
  const g = pick([
    { s: "oogkleur (blou, bruin, groen)", a: "Kwalitatief" },
    { s: "gunsteling sport", a: "Kwalitatief" },
    { s: "die aantal boeke wat gelees is", a: "Kwantitatief" },
    { s: "'n leerder se toetspunt", a: "Kwantitatief" },
    { s: "haarkleur", a: "Kwalitatief" },
    { s: "lengte in sentimeter", a: "Kwantitatief" },
  ]);
  return {
    type: "mc",
    prompt: `Is <b>${g.s}</b> kwalitatiewe of kwantitatiewe data?`,
    options: woordKeuses(g.a, [g.a === "Kwalitatief" ? "Kwantitatief" : "Kwalitatief"]),
    hint: "Kwalitatief beskryf 'n EIENSKAP of kategorie. Kwantitatief is 'n GETAL wat gemeet of getel is.",
    answerLabel: g.a,
    solution: [{ s: g.a === "Kwalitatief" ? "Dit beskryf 'n eienskap, nie 'n getal nie — kwalitatief." : "Dit is 'n getal wat getel of gemeet word — kwantitatief." }],
  };
};

const diskreetKontinu = () => {
  const g = pick([
    { s: "die aantal broers en susters wat 'n leerder het", a: "Diskreet" },
    { s: "die aantal motors in 'n parkeerterrein", a: "Diskreet" },
    { s: "'n leerder se massa in kilogram", a: "Kontinu" },
    { s: "die tyd wat 'n leerder aan huiswerk bestee", a: "Kontinu" },
    { s: "die aantal boeke op 'n rak", a: "Diskreet" },
    { s: "die lengte van 'n potlood in millimeter", a: "Kontinu" },
  ]);
  return {
    type: "mc",
    prompt: `Is <b>${g.s}</b> diskrete of kontinue data?`,
    options: woordKeuses(g.a, [g.a === "Diskreet" ? "Kontinu" : "Diskreet"]),
    hint: "Diskreet = telbare waardes (heelgetalle). Kontinu = meetbare waardes, waar desimale sin maak.",
    answerLabel: g.a,
    solution: [{ s: g.a === "Diskreet" ? "Jy tel dit, en 'n halwe een bestaan nie — diskreet." : "Jy meet dit, en desimale maak sin — kontinu." }],
  };
};

const simbole = () => {
  const g = pick([
    { s: "Σx", a: "die som van al die waardes", ander: ["die aantal waardes", "die gemiddeld", "die grootste waarde"] },
    { s: "n", a: "die aantal waardes", ander: ["die som van die waardes", "die gemiddeld", "die mediaan"] },
    { s: "x̄", a: "die gemiddeld", ander: ["die som van die waardes", "die aantal waardes", "die middelste waarde"] },
  ]);
  return {
    type: "mc",
    prompt: `Wat beteken <b>${g.s}</b>?`,
    options: woordKeuses(g.a, g.ander),
    hint: "x̄ = Σx ÷ n. Die gemiddeld is die som gedeel deur die aantal.",
    answerLabel: g.a,
    solution: [{ s: `${g.s} is ${g.a}.` }],
  };
};

const modusGeenKnoppie = () => {
  const data = datastel(randInt(8, 10), 2, 12);
  const m = mode(data);
  const soort = pick(["watWys", "watNie"]);

  if (soort === "watNie") {
    return {
      type: "mc",
      prompt: "Watter een van hierdie kan jy <b>NIE</b> direk op die sakrekenaar aflees nie?",
      options: woordKeuses("die modus", ["die mediaan", "die gemiddeld", "Q3"]),
      hint: "Die sakrekenaar gee n, Σx, x̄, minX, maxX, Q1, med en Q3 — maar nooit die modus nie.",
      answerLabel: "die modus",
      solution: [
        { s: "Die sakrekenaar het geen modus-knoppie nie." },
        { s: "Jy kry die modus met die oog: die waarde wat die meeste voorkom." },
      ],
    };
  }
  const regte = Array.isArray(m) ? m[0] : m;
  const ander = [...new Set(data)].filter(v => v !== regte);
  return {
    type: "mc",
    prompt: `Wat is die <b>modus</b> van hierdie data?<br><b>${lys(data)}</b>`,
    options: woordKeuses(G(regte), shuffled(ander).slice(0, 3).map(v => G(v))),
    hint: "Die modus is die waarde wat die MEESTE voorkom. Die sakrekenaar gee dit nie — tel self.",
    answerLabel: G(regte),
    solution: [
      { s: `${G(regte)} kom die meeste kere voor.` },
      { s: "Onthou: hiervoor is daar geen knoppie nie." },
    ],
  };
};

const omvangDef = () => ({
  type: "mc",
  prompt: "Wat is die <b>omvang</b> (variasiewydte) van 'n datastel?",
  options: woordKeuses("die grootste waarde − die kleinste waarde", [
    "die middelste waarde",
    "die som ÷ die aantal",
    "Q3 − Q1",
  ]),
  hint: "Omvang = maks − min. Q3 − Q1 is iets anders — dis die IKV.",
  answerLabel: "die grootste waarde − die kleinste waarde",
  solution: [{ s: "Omvang = maks − min.", r: "Q3 − Q1 is die IKV, nie die omvang nie." }],
});

const uitskieterDef = () => ({
  type: "mc",
  prompt: "Wat is 'n <b>uitskieter</b>?",
  options: woordKeuses("'n waarde wat baie kleiner of baie groter is as die res van die data", [
    "die waarde wat die meeste voorkom",
    "die middelste waarde in 'n geordende stel",
    "die verskil tussen die grootste en kleinste waarde",
  ]),
  hint: "'n Uitskieter lê ver van die res af — buite Q1 − 1,5(IKV) of Q3 + 1,5(IKV).",
  answerLabel: "'n waarde wat baie kleiner of baie groter is as die res van die data",
  solution: [{ s: "Toets dit met die grense: Q1 − 1,5(IKV) en Q3 + 1,5(IKV)." }],
});

const transformasies = () => {
  const k = randInt(3, 9);
  const g = pick([
    { v: `Elke waarde word met ${k} vermeerder. Wat gebeur met die <b>omvang</b>?`,
      a: "dit bly onveranderd", ander: [`dit word ${k} meer`, `dit word ${k} keer groter`, `dit word ${k} minder`],
      r: "Almal skuif ewe veel op, dus bly die gaping tussen grootste en kleinste dieselfde." },
    { v: `Elke waarde word met ${k} vermeerder. Wat gebeur met die <b>gemiddeld</b>?`,
      a: `dit word ${k} meer`, ander: ["dit bly onveranderd", `dit word ${k} keer groter`, `dit word ${k} minder`],
      r: "Skuif elke waarde op en die gemiddeld skuif presies saam." },
    { v: `Elke waarde word met ${k} vermenigvuldig. Wat gebeur met die <b>omvang</b>?`,
      a: `dit word ${k} keer groter`, ander: ["dit bly onveranderd", `dit word ${k} meer`, `dit word ${k} keer kleiner`],
      r: "Vermenigvuldiging rek die hele stel uit, en die omvang rek saam." },
    { v: `Elke waarde word met ${k} vermenigvuldig. Wat gebeur met die <b>mediaan</b>?`,
      a: `dit word ${k} keer groter`, ander: ["dit bly onveranderd", `dit word ${k} meer`, `dit word ${k} keer kleiner`],
      r: "Die middelste waarde word self met k vermenigvuldig." },
  ]);
  return {
    type: "mc",
    prompt: g.v,
    options: woordKeuses(g.a, g.ander),
    hint: "+k skuif die gemiddeld, mediaan en modus op, maar los die omvang onveranderd. ×k vermenigvuldig alles, omvang inkluis.",
    answerLabel: g.a,
    solution: [{ s: g.a, r: g.r }],
  };
};

/* ============================================================
   AANGESKAKEL 2026-08-28 (sessie 2)
   ------------------------------------------------------------
   Albei het gewag vir sakrekenaar-werk wat nou in Blipwork gedoen,
   daar geverifieer en hierheen gekopieer is:
     • leesSomX       — SHIFT 1 → 3 (Sum) → 2 (Σx) werk nou
     • veranderWaarde — ▲▼◀▶ werk nou binne die datatabel
   ============================================================ */

const leesSomX = () => {
  const data = datastel(randInt(7, 9), 2, 18);
  const som = data.reduce((s, v) => s + v, 0);
  return {
    type: "calcdo",
    setup: { data },
    prompt: `Die data <b>${lys(data)}</b> is reeds ingetik. Lees <b>Σx</b> af — die som van al die waardes.`,
    task: "Gebruik die STAT → Sum-kieslys op die sakrekenaar hieronder.",
    goal: { type: "stat", tok: "Σx", value: som, tol: 1e-9 },
    hint: "SHIFT, 1 (STAT), 3 (Sum), dan <b>2</b> (Σx), dan =. Let op: Σx is opsie 2 — opsie 1 is Σx².",
    answerLabel: `Σx = ${G(som)}`,
    solution: [
      { s: "Druk SHIFT, 1 (STAT)." },
      { s: "Kies 3 (Sum), dan 2 (Σx) — nie 1 nie, want dís Σx²." },
      { s: "Druk = om die som te wys." },
    ],
  };
};

const veranderWaarde = () => {
  const data = datastel(randInt(6, 7), 3, 15);
  const i = randInt(0, data.length - 1);
  /* Die nuwe waarde moet VERSKIL van wat reeds daar staan. Sonder hierdie lus
     rol dit sowat een keer uit dertien 'n "verander ry 3 na 7" waar ry 3 reeds
     7 is — 'n onsinvraag, en boonop een wat nooit as reg gemerk kan word nie,
     want daar is niks om te verander nie. (Gevind 2026-08-28 toe een rondte
     uit tien 12/13 gehaal het.) */
  let nuut = randInt(3, 15);
  for (let p = 0; p < 40 && nuut === data[i]; p++) nuut = randInt(3, 15);
  if (nuut === data[i]) nuut = data[i] === 15 ? 14 : data[i] + 1;
  const na = data.slice(); na[i] = nuut;
  return {
    type: "calcdo",
    setup: { data },
    prompt: `Die data <b>${lys(data)}</b> is ingetik, maar ry ${i + 1} is verkeerd. Verander dit na <b>${G(nuut)}</b>.`,
    task: "Gaan terug boontoe in die tabel en tik die regte waarde oor.",
    /* moetRedigeer: hy moet die waarde REGTIG gaan oorskryf. Sonder dit sou
       uitvee-en-alles-oortik ook geslaag het, en dan oefen hy niks. */
    goal: { type: "data", expect: na, moetRedigeer: true },
    hint: "SHIFT, 1 (STAT), 2 (Data) wys die tabel weer. Gebruik ▲ en ▼ om by die ry te kom, tik die nuwe waarde en druk =.",
    answerLabel: `Ry ${i + 1}: ${G(data[i])} → ${G(nuut)}`,
    solution: [
      { s: "Maak die datatabel weer oop: SHIFT, 1, 2 (Data)." },
      { s: `Beweeg met ▲ / ▼ tot by ry ${i + 1}.` },
      { s: "Tik die nuwe waarde en druk = om dit te stoor." },
    ],
  };
};

/* ============================================================
   DIE RONDTE
   ============================================================ */

const AFLEES = [leesN, leesSomX, leesGemiddeld, leesMin, leesMaks, leesQ1, leesMediaan, leesQ3];
const KWARTIEL = [leesQ1, leesMediaan, leesQ3];
const KETTINGS = [omvang, ikv, uitskieters];
const TEORIE = [populasieSteekproef, kwalKwant, diskreetKontinu, simbole,
                modusGeenKnoppie, omvangDef, uitskieterDef, transformasies];

/* Vir die toetsbank (verify-r1.html) — ook die geblokte twee, sodat hulle
   nagegaan word nog voor hulle aangeskakel word. */
export const ALLE_VAARDIGHEDE = {
  maakSkoon, freqAf, statModus, leesIn,
  leesN, leesGemiddeld, leesMin, leesMaks, leesQ1, leesMediaan, leesQ3,
  omvang, ikv, uitskieters,
  populasieSteekproef, kwalKwant, diskreetKontinu, simbole,
  modusGeenKnoppie, omvangDef, uitskieterDef, transformasies,
  leesSomX, veranderWaarde,
};

/* 'n Generator wat null teruggee (te veel pogings) mag NOOIT 'n leë vraag
   deurlaat nie — ons rol dan eerder 'n ander vaardigheid. */
function rol(gen, terugval) {
  const q = gen();
  if (q) return q;
  return terugval();
}

/* Rondte 2 hergebruik hierdie twee onveranderd — dieselfde ritueel, en dit
   moet presies dieselfde voel as in Rondte 1. */
export { maakSkoon, statModus };

export const rondte1 = {
  id: "r1",
  titel: "Ongegroepeerde data",
  blurb: "Die sakrekenaarstappe vir los waardes — skoonmaak, intik, aflees, en dan IKV en uitskieters.",
  lengte: 13,

  intro: [
    {
      titel: "Die ritueel",
      html: `<ol>
        <li>Maak skoon — SHIFT, 9, 3, =</li>
        <li>Sit FREQ af — vir los waardes</li>
        <li>STAT-modus — MODE, 3, 1</li>
        <li>Tik die data in — elke getal gevolg deur =</li>
        <li>Lees af — onder SHIFT, 1 (STAT)</li>
      </ol>
      <p>Die sakrekenaar het <b>geen knoppie</b> vir die modus, die omvang, die IKV of die
      uitskietergrense nie — dié doen jy self, en hierdie rondte oefen presies dit.</p>`,
    },
  ],

  bou() {
    const vrae = [];

    // 1–3 · die ritueel, één sleutelvolgorde elk
    vrae.push(maakSkoon(), freqAf(), statModus());

    // 4 · tik die data self in
    vrae.push(leesIn());

    // 5 · gaan terug en maak één waarde reg. Dit sit doelbewus DIREK ná die
    // intik: hy het pas 'n tabel gebou, en nou moet hy een ry daarvan gaan haal.
    vrae.push(veranderWaarde());

    // 6–9 · vier aflees-vrae. Altyd ten minste een kwartiel, want dít is
    // wat hy vir die IKV en die uitskieters nodig gaan hê.
    const kwartiel = pick(KWARTIEL);
    const res = shuffled(AFLEES.filter(g => g !== kwartiel)).slice(0, 3);
    shuffled([kwartiel, ...res]).forEach(g => vrae.push(g()));

    // 9–10 · twee kettings, uitskieters altyd laaste van die twee
    const anderKetting = pick([omvang, ikv]);
    vrae.push(rol(anderKetting, omvang));
    vrae.push(rol(uitskieters, omvangDef));

    // 11–12 · twee teorievrae
    shuffled(TEORIE).slice(0, 2).forEach(g => vrae.push(g()));

    return vrae;
  },
};
