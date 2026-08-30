/* ============================================================
   RONDTE 2 · GEGROEPEERDE DATA
   ------------------------------------------------------------
   Die frekwensiekolom gaan AAN. Twee kolomme: waarde en frekwensie.

   Dieselfde helling as Rondte 1 — die eerste drie vrae is één
   sleutelvolgorde elk, en dit is doelbewus dieselfde ritueel
   (skoonmaak → FREQ → STAT) sodat dit bekend voel.

     vraag 1–3   opstel, maar nou FREQ AAN
     vraag 4     tik 'n frekwensietabel in (twee kolomme)
     vraag 5     verander één frekwensie
     vraag 6–9   lees n, Σfx, x̄ en med af
     vraag 10–11 kettings — elke subvraag bly één stap
     vraag 12–13 teorie

   DIE TWEE GROOT IDEES VAN HIERDIE RONDTE
   1. Met FREQ aan is <b>n die TOTALE frekwensie</b>, nie die aantal
      rye nie, en Σx is eintlik Σfx. Dis presies waar leerders 'n
      gegroepeerde gemiddeld verloor.
   2. Vir klasse tik jy die <b>klasmiddelpunte</b> in, met hulle
      frekwensies. Dan gee die sakrekenaar die gemiddeld, en — dit is
      die kortpad wat 'n lang vraestel red — ook die <b>mediaan-klas</b>,
      want med kom terug as die middelpunt van daardie klas.

   Klasse is deurgaans van die vorm 0 < x ≤ 10 met klaswydte 10, sodat
   elke middelpunt 'n heelgetal is (5, 15, 25 …). Met 30–39-klasse is
   die middelpunt 34,5 en dan tik hy heeltyd kommas in — dis 'n toets
   van geduld, nie van die metode.
   ============================================================ */
import { mean, sortAsc, quartilesExclusive } from "../statlib.js";
import { G, keuses, woordKeuses, randInt, pick, shuffled } from "./_gedeel.js";
import { maakSkoon, statModus } from "./r1-ongegroepeer.js";

/* ------------------------------------------------------------
   Bouers
   ------------------------------------------------------------ */

/* 'n Diskrete frekwensietabel: los waardes met hoe dikwels elkeen voorkom.
   Soos bl. 65 van sy notas (punt 5;6;7 met frekwensie 2;3;5). */
function frekTabel(rye = randInt(3, 4)) {
  const begin = randInt(2, 8);
  const waardes = Array.from({ length: rye }, (_, i) => begin + i);
  const freks = Array.from({ length: rye }, () => randInt(2, 9));
  return { waardes, freks };
}

/* Klasse van die vorm  a < x ≤ a+10  — middelpunte is heelgetalle. */
function klasse(aantal = randInt(4, 5)) {
  const w = 10;
  return Array.from({ length: aantal }, (_, i) => ({
    lo: i * w, hi: (i + 1) * w, mid: i * w + w / 2, f: randInt(2, 15), w,
  }));
}

const klasNaam = k => `${G(k.lo)} < x ≤ ${G(k.hi)}`;
const totaalF = ks => ks.reduce((s, k) => s + k.f, 0);

/* die tabel as HTML — dieselfde blokkie-styl as die res van die app */
function klasTabel(ks, kop = "Klasinterval") {
  return `<table class="dtab"><tr><th>${kop}</th><th>Frekwensie (f)</th></tr>`
    + ks.map(k => `<tr><td>${klasNaam(k)}</td><td>${G(k.f)}</td></tr>`).join("")
    + `<tr class="tot"><td>Totaal</td><td>${G(totaalF(ks))}</td></tr></table>`;
}
function frekTabelHtml(t) {
  return `<table class="dtab"><tr><th>Waarde (x)</th>`
    + t.waardes.map(v => `<td>${G(v)}</td>`).join("") + `</tr><tr><th>Frekwensie (f)</th>`
    + t.freks.map(v => `<td>${G(v)}</td>`).join("") + `</tr></table>`;
}

/* die data soos die sakrekenaar dit vooraf gelaai kry */
const pare = t => t.waardes.map((x, i) => ({ x, f: t.freks[i] }));
const uitgepak = t => t.waardes.flatMap((x, i) => Array(t.freks[i]).fill(x));

/* ============================================================
   1. OPSTEL
   ============================================================ */

const freqAan = () => ({
  type: "calcdo",
  prompt: "Sit die frekwensiekolom (FREQ) <b>aan</b>. Met 'n frekwensietabel moet jy kan sê hoe dikwels elke waarde voorkom.",
  task: "Werk deur die SETUP-kieslys op die sakrekenaar hieronder.",
  goal: { type: "freq", on: true },
  hint: "FREQ sit in SETUP: SHIFT, MODE, dan ▼ na die tweede bladsy, dan 4 (STAT), dan 1 (ON).",
  answerLabel: "SHIFT, MODE, ▼, 4 (STAT), 1 (ON)",
  solution: [
    { s: "Druk SHIFT, MODE om SETUP oop te maak." },
    { s: "Druk ▼ vir die tweede bladsy." },
    { s: "Kies 4 (STAT), dan 1 (ON) — nou is daar 'n FREQ-kolom." },
  ],
});

/* ============================================================
   2. TABEL INTIK EN REGMAAK
   ============================================================ */

const leesFrekTabel = () => {
  const t = frekTabel();
  return {
    type: "calcdo",
    prompt: `Tik hierdie frekwensietabel op die sakrekenaar in:${frekTabelHtml(t)}`,
    /* Elke vraag begin met 'n SKOON sakrekenaar — die FREQ wat hy in vraag 2
       aangesit het, is hier weer af. Die taak en die wenk sê dit dus reguit,
       anders sit hy en tik in 'n tabel met net een kolom. */
    task: "Sit eers FREQ aan (dit is weer af), gaan dan na 1-VAR en tik die twee kolomme in.",
    goal: { type: "data", expect: t.waardes, freq: t.freks },
    /* Die sleutelvolgorde is dié van die REGTE fx-991ZA (foto's, 2026-08-28):
       = loop AF met die X-kolom, hy spring nie oor na FREQ nie. Die masjien vul
       eers die hele X-kolom, en FREQ is 'n aparte draai met ▶. */
    hint: "Eers SHIFT, MODE, ▼, 4 (STAT), 1 (ON) vir die FREQ-kolom. Dan MODE, 3, 1 vir 1-VAR. "
        + "Tik al die x-waardes onder mekaar in, elkeen gevolg deur =. Gaan dan met ▶ na die "
        + "FREQ-kolom, met ▲ op tot by ry 1, en tik die frekwensies net so onder mekaar in.",
    answerLabel: `x: ${t.waardes.map(v => G(v)).join("; ")} &nbsp;·&nbsp; f: ${t.freks.map(v => G(v)).join("; ")}`,
    solution: [
      { s: "SHIFT, MODE, ▼, 4 (STAT), 1 (ON) — anders is daar net één kolom.", r: "FREQ aan" },
      { s: "MODE, 3 (STAT), 1 (1-VAR) maak die tabel oop." },
      { s: "Tik die x-waardes een vir een in, elke keer met =. Die = beweeg jou AF in dieselfde kolom.", r: "X-kolom" },
      { s: "Druk ▶ om na die FREQ-kolom te gaan, en ▲ tot by ry 1.", r: "oor na FREQ" },
      { s: "Tik elke frekwensie in, ook elke keer met =.", r: "FREQ-kolom" },
    ],
  };
};

const veranderFrek = () => {
  const t = frekTabel();
  const i = randInt(0, t.waardes.length - 1);
  let nuut = randInt(2, 9);
  for (let p = 0; p < 40 && nuut === t.freks[i]; p++) nuut = randInt(2, 9);
  if (nuut === t.freks[i]) nuut = t.freks[i] === 9 ? 8 : t.freks[i] + 1;
  const naFreks = t.freks.slice(); naFreks[i] = nuut;
  return {
    type: "calcdo",
    setup: { freq: true, data: pare(t) },
    prompt: `Die tabel is ingetik, maar die frekwensie van <b>${G(t.waardes[i])}</b> is verkeerd. `
          + `Dit moet <b>${G(nuut)}</b> wees, nie ${G(t.freks[i])} nie.${frekTabelHtml(t)}`,
    task: "Gaan terug in die tabel en maak net daardie een frekwensie reg.",
    goal: { type: "data", expect: t.waardes, freq: naFreks, moetRedigeer: true },
    hint: "SHIFT, 1 (STAT), 2 (Data) wys die tabel weer. Gebruik ▲ ▼ ◀ ▶ om by die regte sel in die FREQ-kolom te kom, tik die nuwe getal en druk =.",
    answerLabel: `f van ${G(t.waardes[i])}: ${G(t.freks[i])} → ${G(nuut)}`,
    solution: [
      { s: "SHIFT, 1, 2 (Data) maak die tabel weer oop." },
      { s: `Beweeg na ry ${i + 1}, en dan met ▶ na die FREQ-kolom.` },
      { s: "Tik die nuwe frekwensie en druk = om dit te stoor." },
    ],
  };
};

/* ============================================================
   3. AFLEES — die tabel is reeds ingetik
   ============================================================ */

function afleesFrek({ tok, naam, wat, menu, item, waarde, wenkExtra = "" }) {
  return () => {
    const t = frekTabel();
    const v = waarde(t);
    const pad = menu === "Var" ? `SHIFT, 1 (STAT), 4 (Var), ${item}`
              : menu === "Sum" ? `SHIFT, 1 (STAT), 3 (Sum), ${item}`
              : `SHIFT, 1 (STAT), 6 (MinMax), ${item}`;
    return {
      type: "calcdo",
      setup: { freq: true, data: pare(t) },
      prompt: `Hierdie frekwensietabel is reeds ingetik. Lees <b>${naam}</b> af — ${wat}.${frekTabelHtml(t)}`,
      task: `Gebruik die STAT → ${menu}-kieslys op die sakrekenaar hieronder.`,
      goal: { type: "stat", tok, value: v, tol: 1e-9 },
      hint: `${pad}, dan =.${wenkExtra}`,
      answerLabel: `${naam} = ${G(v)}`,
      solution: [
        { s: "Druk SHIFT, 1 om die STAT-kieslys oop te maak." },
        { s: `Kies ${menu === "Var" ? "4 (Var)" : menu === "Sum" ? "3 (Sum)" : "6 (MinMax)"}, dan ${item}.` },
        { s: "Druk = om die waarde te wys." },
      ],
    };
  };
}

const leesNFrek = afleesFrek({
  tok: "n", naam: "n", wat: "en let mooi op wat dit eintlik tel",
  menu: "Var", item: "1 (n)", waarde: t => t.freks.reduce((a, b) => a + b, 0),
  wenkExtra: " Pas op: n is die <b>totale frekwensie</b> (al die f'e bymekaar), nie die aantal rye nie.",
});

const leesSomFx = afleesFrek({
  tok: "Σx", naam: "Σx", wat: "wat hier eintlik Σfx is: elke waarde maal sy frekwensie, alles bymekaar",
  menu: "Sum", item: "2 (Σx)", waarde: t => t.waardes.reduce((s, x, i) => s + x * t.freks[i], 0),
  wenkExtra: " Σx is opsie <b>2</b> — opsie 1 is Σx².",
});

const leesGemiddeldFrek = afleesFrek({
  tok: "x̄", naam: "die gemiddeld (x̄)", wat: "wat hier Σfx ÷ n is",
  menu: "Var", item: "2 (x̄)", waarde: t => mean(uitgepak(t)),
});

const leesMediaanFrek = afleesFrek({
  tok: "med", naam: "die mediaan", wat: "die middelste waarde as jy al die herhalings uitskryf",
  menu: "MinMax", item: "4 (med)", waarde: t => quartilesExclusive(sortAsc(uitgepak(t))).med,
});

/* ============================================================
   4. KETTINGS
   ============================================================ */

/* Die gegroepeerde gemiddeld: middelpunt → intik → aflees. */
const gemiddeldeVanKlasse = () => {
  for (let poging = 0; poging < 60; poging++) {
    const ks = klasse();
    const k = pick(ks);
    const n = totaalF(ks);
    const somFx = ks.reduce((s, c) => s + c.mid * c.f, 0);
    const gem = somFx / n;

    const kMid = keuses(k.mid, [k.lo, k.hi, k.lo + k.w]);
    const kN = keuses(n, [ks.length, somFx, n - 1]);
    const kGem = keuses(gem, [somFx / ks.length, gem + k.w, gem / 2]);
    if (!kMid || !kN || !kGem) continue;

    return {
      type: "steps",
      prompt: `Die gemiddeld van 'n gegroepeerde tabel.${klasTabel(ks)}`,
      hint: "Vir klasse tik jy die MIDDELPUNTE in, elkeen met sy frekwensie. Dan lees jy x̄ af.",
      steps: [
        {
          prompt: `Wat is die <b>klasmiddelpunt</b> van ${klasNaam(k)}?`,
          options: kMid,
          note: `Middelpunt = (${G(k.lo)} + ${G(k.hi)}) ÷ 2 = <b>${G(k.mid)}</b>`,
        },
        {
          prompt: "Wat tik jy in die <b>x-kolom</b> van die sakrekenaar in?",
          options: woordKeuses("die klasmiddelpunte", [
            "die ondergrense", "die bogrense", "die frekwensies",
          ]),
          note: "Die middelpunt staan in vir elke waarde in daardie klas. Dít is ook hoekom die antwoord 'n <b>skatting</b> is.",
        },
        {
          prompt: "Jy lees <b>n</b> af. Wat wys dit?",
          options: kN,
          note: `n is die totale frekwensie: <b>${G(n)}</b> — nie ${G(ks.length)} rye nie.`,
        },
        {
          prompt: "Lees nou <b>x̄</b> af. Wat is die gemiddeld?",
          options: kGem,
          note: `x̄ = Σfx ÷ n = ${G(somFx)} ÷ ${G(n)} = <b>${G(gem)}</b>`,
        },
      ],
    };
  }
  return null;
};

/* Die mediaan-klas — met die sakrekenaar, nie met 'n posisieformule nie.
   Tik die middelpunte met hul frekwensies in, lees med af, en die klas
   waarvan dít die middelpunt is, IS die mediaan-klas. Ons rol net stelle
   waar med presies op 'n middelpunt val, sodat die antwoord ondubbelsinnig
   is (by 'n ewe n kan die twee middelste waardes in verskillende klasse lê
   en dan gee med iets tussenin — daardie stelle word oorgeslaan). */
const mediaanKlas = () => {
  for (let poging = 0; poging < 200; poging++) {
    const ks = klasse();
    const uitgepakte = ks.flatMap(k => Array(k.f).fill(k.mid));
    const med = quartilesExclusive(sortAsc(uitgepakte)).med;
    const trefKlas = ks.find(k => k.mid === med);
    if (!trefKlas) continue;                       // med val tussen twee klasse — slaan oor

    const modaal = ks.reduce((a, k) => (k.f > a.f ? k : a), ks[0]);
    if (ks.filter(k => k.f === modaal.f).length > 1) continue;   // twee modale klasse
    if (modaal === trefKlas) continue;              // hou die twee antwoorde verskillend

    const ander = ks.filter(k => k !== trefKlas);
    const kMed = keuses(med, [modaal.mid, ander[0].mid, ander[ander.length - 1].mid]);
    if (!kMed) continue;                            // te min verskillende opsies — rol weer
    return {
      type: "steps",
      prompt: `Die mediaan-klas — sonder om te tel.${klasTabel(ks)}`,
      hint: "Tik die klasmiddelpunte met hulle frekwensies in en lees med af. Die klas waarvan dit die middelpunt is, is die mediaan-klas.",
      steps: [
        {
          prompt: "Jy tik die middelpunte met hul frekwensies in en lees <b>med</b> af. Wat wys die sakrekenaar?",
          options: kMed,
          note: `med = <b>${G(med)}</b>`,
        },
        {
          prompt: `Die sakrekenaar wys <b>${G(med)}</b>. In watter klas lê die mediaan dan?`,
          options: woordKeuses(klasNaam(trefKlas), shuffled(ander).slice(0, 3).map(klasNaam)),
          note: `${G(med)} is die middelpunt van ${klasNaam(trefKlas)}, dus is dít die <b>mediaan-klas</b>.`,
        },
        {
          prompt: "En watter klas is die <b>modale klas</b>?",
          options: woordKeuses(klasNaam(modaal), shuffled(ks.filter(k => k !== modaal)).slice(0, 3).map(klasNaam)),
          note: `Die modale klas is die een met die grootste frekwensie (${G(modaal.f)}) — die mediaan-klas is 'n ander vraag.`,
        },
      ],
    };
  }
  return null;
};

/* Hoeveel persent lê bo 'n klas? */
const persentasieBo = () => {
  for (let poging = 0; poging < 60; poging++) {
    const ks = klasse();
    const i = randInt(1, ks.length - 2);
    const grens = ks[i].hi;
    const bo = ks.slice(i + 1).reduce((s, k) => s + k.f, 0);
    const n = totaalF(ks);
    if (bo === 0 || bo === n) continue;
    const pers = bo / n * 100;

    const kBo = keuses(bo, [n - bo, ks[i].f, bo + ks[i].f]);
    const kPers = keuses(pers, [(n - bo) / n * 100, bo, bo / n]);
    if (!kBo || !kPers) continue;

    return {
      type: "steps",
      prompt: `Watter persentasie lê <b>bo ${G(grens)}</b>?${klasTabel(ks)}`,
      hint: "Tel eers hoeveel daar bo die grens lê, deel dan deur die totaal en maal met 100.",
      steps: [
        {
          prompt: `Hoeveel waardes lê bo ${G(grens)}?`,
          options: kBo,
          note: `Tel die frekwensies van elke klas ná ${G(grens)}: <b>${G(bo)}</b>`,
        },
        {
          prompt: `Skryf dit as 'n persentasie van die totaal (${G(n)}).`,
          options: kPers,
          note: `${G(bo)} ÷ ${G(n)} × 100 = <b>${G(pers)}%</b>`,
        },
      ],
    };
  }
  return null;
};

/* ============================================================
   5. TEORIE
   ============================================================ */

const klaswydte = () => {
  const ks = klasse();
  return {
    type: "mc",
    prompt: `Wat is die <b>klaswydte</b> van hierdie tabel?${klasTabel(ks)}`,
    options: keuses(ks[0].w, [ks[0].w / 2, ks[0].w * ks.length, ks[0].w + 1]),
    hint: "Klaswydte = die verskil tussen twee opeenvolgende ondergrense.",
    answerLabel: G(ks[0].w),
    solution: [{ s: `${G(ks[1].lo)} − ${G(ks[0].lo)} = ${G(ks[0].w)}` }],
  };
};

const nIsTotaal = () => ({
  type: "mc",
  prompt: "Die FREQ-kolom is aan en jy het 'n tabel met 4 rye ingetik. Jy lees <b>n</b> af. Wat wys dit?",
  options: woordKeuses("die totale frekwensie — al die f'e bymekaar", [
    "4, want daar is 4 rye",
    "die grootste frekwensie",
    "die som van die x-waardes",
  ]),
  hint: "Met FREQ aan tel die sakrekenaar elke waarde so dikwels soos sy frekwensie sê.",
  answerLabel: "die totale frekwensie",
  solution: [
    { s: "n is nie die aantal rye nie." },
    { s: "Dis waar 'n gegroepeerde gemiddeld die maklikste verlore gaan." },
  ],
});

const waaromSkatting = () => ({
  type: "mc",
  prompt: "Hoekom is die gemiddeld van 'n <b>gegroepeerde</b> tabel net 'n <b>skatting</b>?",
  options: woordKeuses("want elke waarde word deur haar klas se middelpunt vervang", [
    "want die sakrekenaar rond af",
    "want die frekwensies is geskat",
    "want die klaswydte verander",
  ]),
  hint: "Jy weet nie meer wat die presiese waardes was nie — net in watter klas hulle geval het.",
  answerLabel: "elke waarde word deur haar klas se middelpunt vervang",
  solution: [{ s: "Die oorspronklike getalle is weg; net die klasse bly oor." }],
});

const grenseVraag = () => {
  const ks = klasse();
  const k = pick(ks.slice(1));
  const watter = pick(["onder", "bo"]);
  return {
    type: "mc",
    prompt: `Wat is die <b>${watter}grens</b> van die klas ${klasNaam(k)}?`,
    options: keuses(watter === "onder" ? k.lo : k.hi, [watter === "onder" ? k.hi : k.lo, k.mid, k.lo + k.w * 2]),
    hint: "Die ondergrens is die kleiner getal van die klas, die bogrens die groter een.",
    answerLabel: G(watter === "onder" ? k.lo : k.hi),
    solution: [{ s: `${klasNaam(k)} loop van ${G(k.lo)} tot ${G(k.hi)}.` }],
  };
};

const telstrepe = () => {
  const f = randInt(6, 19);
  const volle = Math.floor(f / 5), res = f % 5;
  const strepe = (Array(volle).fill("卌").join(" ") + " " + "|".repeat(res)).trim();
  return {
    type: "mc",
    prompt: `Telstrepe word in vyfe getel. Watter frekwensie is dit?<br><span class="tel">${strepe}</span>`,
    options: keuses(f, [f + 5, f - 1, volle]),
    hint: "Elke volle blokkie is 5, en die los strepies tel jy een vir een by.",
    answerLabel: G(f),
    solution: [{ s: `${volle} × 5 + ${res} = ${G(f)}` }],
  };
};

const modaleKlasVraag = () => {
  for (let poging = 0; poging < 60; poging++) {
    const ks = klasse();
    const modaal = ks.reduce((a, k) => (k.f > a.f ? k : a), ks[0]);
    if (ks.filter(k => k.f === modaal.f).length > 1) continue;
    return {
      type: "mc",
      prompt: `Wat is die <b>modale klas</b>?${klasTabel(ks)}`,
      options: woordKeuses(klasNaam(modaal), shuffled(ks.filter(k => k !== modaal)).slice(0, 3).map(klasNaam)),
      hint: "Die modale klas is die klas met die grootste frekwensie.",
      answerLabel: klasNaam(modaal),
      solution: [{ s: `Die grootste frekwensie is ${G(modaal.f)}, by ${klasNaam(modaal)}.` }],
    };
  }
  return null;
};

/* ============================================================
   DIE RONDTE
   ============================================================ */

const AFLEES = [leesNFrek, leesSomFx, leesGemiddeldFrek, leesMediaanFrek];
const KETTINGS = [gemiddeldeVanKlasse, mediaanKlas, persentasieBo];
const TEORIE = [klaswydte, nIsTotaal, waaromSkatting, grenseVraag, telstrepe, modaleKlasVraag];

export const ALLE_VAARDIGHEDE = {
  freqAan, leesFrekTabel, veranderFrek,
  leesNFrek, leesSomFx, leesGemiddeldFrek, leesMediaanFrek,
  gemiddeldeVanKlasse, mediaanKlas, persentasieBo,
  klaswydte, nIsTotaal, waaromSkatting, grenseVraag, telstrepe, modaleKlasVraag,
};

/* 'n Generator wat null teruggee mag nooit 'n leë vraag deurlaat nie. */
function rol(...gens) {
  for (const g of gens) { const q = g(); if (q) return q; }
  return nIsTotaal();
}

export const rondte2 = {
  id: "r2",
  titel: "Gegroepeerde data",
  blurb: "Die frekwensiekolom aan — klasse, klasmiddelpunte, Σfx, en die kortpad na die mediaan-klas.",
  lengte: 13,

  intro: [
    {
      titel: "Wat is gegroepeerde data?",
      html: `<p>In plaas van elke waarde los neer te skryf, tel jy hoe dikwels elkeen voorkom en
      sit dit in 'n <b>frekwensietabel</b>: een kolom vir die waarde (x), een vir die
      frekwensie (f).</p>
      <table class="dtab"><tr><th>Punte (x)</th><td>5</td><td>6</td><td>7</td></tr>
      <tr><th>Frekwensie (f)</th><td>2</td><td>3</td><td>5</td></tr></table>`,
    },
    {
      titel: "FREQ aan, en wat n nou beteken",
      html: `<p>Met die FREQ-kolom aan tel die sakrekenaar elke waarde so dikwels soos sy
      frekwensie sê. Daarom is <b>n</b> nou die <b>totale frekwensie</b> (al die f'e bymekaar),
      nie die aantal rye nie — die klassieke plek waar 'n gegroepeerde gemiddeld verlore gaan.</p>
      <p>En <b>Σx</b> word eintlik <b>Σfx</b>.</p>`,
    },
    {
      titel: "Klasse en middelpunte",
      html: `<p>Soms is die data in klasse soos 0 &lt; x ≤ 10. Dan tik jy die <b>klasmiddelpunt</b>
      in as die x-waarde:</p>
      <p>middelpunt = (ondergrens + bogrens) ÷ 2</p>
      <p>Omdat elke waarde deur sy klas se middelpunt vervang word, is die antwoord 'n
      <b>skatting</b> — en dis ook hoekom die kortpad werk: lees med af, en die klas waarvan
      dít die middelpunt is, is die mediaan-klas.</p>`,
    },
  ],

  bou() {
    const vrae = [];

    // 1–3 · dieselfde ritueel as Rondte 1, maar FREQ gaan AAN
    vrae.push(maakSkoon(), freqAan(), statModus());

    // 4–5 · tik die tabel in, maak dan een frekwensie reg
    vrae.push(leesFrekTabel());
    vrae.push(veranderFrek());

    // 6–9 · al vier afleeswaardes, in wisselende volgorde
    shuffled(AFLEES).forEach(g => vrae.push(g()));

    // 10–11 · twee kettings
    const [a, b] = shuffled(KETTINGS).slice(0, 2);
    vrae.push(rol(a, ...KETTINGS));
    vrae.push(rol(b, ...KETTINGS));

    // 12–13 · twee teorievrae
    shuffled(TEORIE).slice(0, 2).forEach(g => vrae.push(rol(g, ...TEORIE)));

    return vrae;
  },
};
