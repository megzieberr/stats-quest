/* ============================================================
   RONDTE 3 · GRAFIEKE
   ------------------------------------------------------------
   Hier is die sakrekenaar meestal weg. Dit gaan oor AFLEES en oor
   weet watter grafiek by watter soort data hoort — en dis presies
   wat 'n meerkeusevraestel oor grafieke vra.

     vraag 1–6   lees iets van 'n grafiek af
     vraag 7–9   kettings — elke subvraag bly één stap
     vraag 10–13 teorie

   Die sakrekenaar kom wél terug by die sirkelgrafiek: hoek =
   (frekwensie ÷ totaal) × 360°.

   Die tekenwerk kom uit twee plekke:
     • histogram en boks-en-snor — js/engine/stats-graph.js, die
       onveranderde kopie uit Blipwork
     • staaf, dubbelstaaf, lyn, sirkel, stam-en-blaar —
       js/engine/g9-grafieke.js, ons eie
   ============================================================ */
import { renderGraph } from "../engine/stats-graph.js";
import {
  tekenStaaf, tekenDubbelStaaf, tekenLyn, tekenSirkel, tekenStamBlaar,
  meetStaaf, meetLyn, meetSektore, bouStamBlaar,
} from "../engine/g9-grafieke.js";
import { sortAsc, quartilesExclusive } from "../statlib.js";
import { G, keuses, woordKeuses, randInt, pick, shuffled } from "./_gedeel.js";

/* ------------------------------------------------------------
   Klein datastelletjies met Afrikaanse etikette
   ------------------------------------------------------------ */
const SPORTE   = ["Sokker", "Netbal", "Rugby", "Krieket", "Tennis", "Hokkie"];
const MAANDE   = ["Jan", "Feb", "Mrt", "Apr", "Mei", "Jun"];
const VERVOER  = ["Bus", "Stap", "Taxi", "Motor", "Fiets"];
const VAKKE    = ["Wiskunde", "Wetenskap"];
const GEURE    = ["Sjokolade", "Aarbei"];

/* ongelyke waardes, sodat "die grootste" nooit dubbelsinnig is */
function uniekeWaardes(n, lo, hi) {
  for (let p = 0; p < 300; p++) {
    const a = Array.from({ length: n }, () => randInt(lo, hi));
    if (new Set(a).size === n) return a;
  }
  return Array.from({ length: n }, (_, i) => lo + i);
}

const staafData = () => {
  const n = randInt(4, 5);
  const name = shuffled(SPORTE).slice(0, n);
  const w = uniekeWaardes(n, 3, 20);
  return { kategorieë: name.map((naam, i) => ({ naam, waarde: w[i] })), asTitel: "Gunsteling sport" };
};

const lynData = () => {
  const n = randInt(5, 6);
  const w = uniekeWaardes(n, 4, 30);
  return { punte: MAANDE.slice(0, n).map((naam, i) => ({ naam, waarde: w[i] })), asTitel: "Maand" };
};

const dstaafData = () => {
  const n = 4;
  const a = uniekeWaardes(n, 10, 60), b = uniekeWaardes(n, 10, 60);
  return {
    kategorieë: MAANDE.slice(0, n).map((naam, i) => ({ naam, a: a[i], b: b[i] })),
    reeksA: GEURE[0], reeksB: GEURE[1], asTitel: "Maand",
  };
};

const sirkelData = () => {
  /* frekwensies wat op 'n totaal van 180 of 360 uitkom, sodat elke hoek
     'n heelgetal is — 'n vraag met 126,000000001° help niemand. */
  const totaal = pick([60, 90, 120, 180]);
  const n = randInt(4, 5);
  const name = shuffled(VERVOER).slice(0, n);
  for (let p = 0; p < 300; p++) {
    const dele = Array.from({ length: n }, () => randInt(1, 6));
    const som = dele.reduce((a, b) => a + b, 0);
    if (totaal % som !== 0) continue;
    const eenheid = totaal / som;
    const freqs = dele.map(d => d * eenheid);
    const hoeke = freqs.map(f => f / totaal * 360);
    if (!hoeke.every(h => Number.isInteger(h))) continue;
    if (new Set(freqs).size !== n) continue;                 // 'n unieke grootste
    return { sektore: name.map((naam, i) => ({ naam, freq: freqs[i] })), totaal };
  }
  return { sektore: name.map((naam, i) => ({ naam, freq: (i + 1) * 10 })), totaal: n * (n + 1) / 2 * 10 };
};

const klasData = () => {
  const w = 10, aantal = randInt(4, 5);
  return Array.from({ length: aantal }, (_, i) => ({
    lower: i * w, upper: (i + 1) * w, freq: randInt(2, 14),
  }));
};

/* ------------------------------------------------------------
   Boks-en-snor data waarvan die vyf getalle VER GENOEG uitmekaar lê.
   Die gekopieerde enjin druk die vyf waardes as etikette bo die boks.
   Lê twee van hulle te na aan mekaar (bv. Q3 = 43 en maks = 44), dan
   val die twee etikette bo-op mekaar en die leerder kan nie sien wat
   hy moet lees nie. Gevind 2026-08-28 deur die SVG se teksblokkies te
   meet — 'n mens sien dit nie in die getalle nie, net op die skerm.
   Die enjin is 'n kopie en mag nie verander word nie, dus los ons dit
   hier op: rol net stelle waar elke twee opeenvolgende waardes ten
   minste GAPING uitmekaar is.
   ------------------------------------------------------------ */
const BOKS_GAPING = 3;

function boksData() {
  for (let poging = 0; poging < 400; poging++) {
    const rou = Array.from({ length: 11 }, () => randInt(4, 46));
    const s = sortAsc(rou);
    const { q1, med, q3 } = quartilesExclusive(s);
    const five = { min: s[0], q1, med, q3, max: s[s.length - 1] };
    const ry = [five.min, five.q1, five.med, five.q3, five.max];
    if (new Set(ry).size !== 5) continue;
    if (ry.some((v, i) => i > 0 && v - ry[i - 1] < BOKS_GAPING)) continue;
    return five;
  }
  return { min: 5, q1: 14, med: 22, q3: 31, max: 44 };
}

const stamData = () => {
  const n = randInt(9, 12);
  const a = Array.from({ length: n }, () => randInt(11, 58));
  return sortAsc(a);
};

/* ============================================================
   1. AFLEES
   ============================================================ */

const staafLees = () => {
  const d = staafData();
  const k = pick(d.kategorieë);
  const soort = pick(["waarde", "grootste", "kleinste"]);
  const gesorteer = d.kategorieë.slice().sort((a, b) => b.waarde - a.waarde);

  if (soort === "waarde") {
    return {
      type: "mc",
      prompt: `Hoeveel leerders het <b>${k.naam}</b> gekies?`,
      graaf: tekenStaaf(d),
      options: keuses(k.waarde, d.kategorieë.filter(c => c !== k).map(c => c.waarde)),
      hint: "Loop met jou oog van die bokant van die staaf na die as links.",
      answerLabel: G(k.waarde),
      solution: [{ s: `Die staaf vir ${k.naam} eindig op ${G(k.waarde)}.` }],
    };
  }
  const reg = soort === "grootste" ? gesorteer[0] : gesorteer[gesorteer.length - 1];
  return {
    type: "mc",
    prompt: `Watter een is die <b>${soort === "grootste" ? "gewildste" : "minste gewilde"}</b>?`,
    graaf: tekenStaaf(d),
    options: woordKeuses(reg.naam, d.kategorieë.filter(c => c !== reg).map(c => c.naam).slice(0, 3)),
    hint: soort === "grootste" ? "Soek die hoogste staaf." : "Soek die laagste staaf.",
    answerLabel: reg.naam,
    solution: [{ s: `${reg.naam} met ${G(reg.waarde)}.` }],
  };
};

const lynLees = () => {
  const d = lynData();
  const p = pick(d.punte);
  return {
    type: "mc",
    prompt: `Wat was die waarde in <b>${p.naam}</b>?`,
    graaf: tekenLyn(d),
    graafByskrif: "'n Lyngrafiek wys verandering oor tyd.",
    options: keuses(p.waarde, d.punte.filter(q => q !== p).map(q => q.waarde)),
    hint: "Soek die punt bo die maand se naam en lees links af.",
    answerLabel: G(p.waarde),
    solution: [{ s: `Die punt bo ${p.naam} lê op ${G(p.waarde)}.` }],
  };
};

const dstaafVerskil = () => {
  for (let poging = 0; poging < 60; poging++) {
    const d = dstaafData();
    const k = pick(d.kategorieë);
    const verskil = Math.abs(k.a - k.b);
    if (verskil === 0) continue;
    const antw = keuses(verskil, [k.a + k.b, k.a, k.b]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Wat is die <b>verskil</b> tussen ${d.reeksA} en ${d.reeksB} in <b>${k.naam}</b>?`,
      graaf: tekenDubbelStaaf(d),
      options: antw,
      hint: "Lees albei stawe vir daardie maand af en trek die kleinste van die grootste af.",
      answerLabel: G(verskil),
      solution: [{ s: `${G(Math.max(k.a, k.b))} − ${G(Math.min(k.a, k.b))} = ${G(verskil)}` }],
    };
  }
  return null;
};

const stamBlaarLees = () => {
  for (let poging = 0; poging < 60; poging++) {
    const data = stamData();
    const soort = pick(["waarde", "hoeveel", "grootste"]);
    const rye = bouStamBlaar(data);
    const graaf = tekenStamBlaar(data);

    if (soort === "hoeveel") {
      const ry = pick(rye);
      const antw = keuses(ry.blare.length, rye.filter(r => r !== ry).map(r => r.blare.length).concat([data.length]));
      if (!antw) continue;
      return {
        type: "mc",
        prompt: `Hoeveel waardes lê in die <b>${ry.stam}0's</b> (stam ${ry.stam})?`,
        graaf,
        options: antw,
        hint: "Tel die blare in daardie ry — elke blaar is een waarde.",
        answerLabel: G(ry.blare.length),
        solution: [{ s: `Stam ${ry.stam} het ${ry.blare.length} blare.` }],
      };
    }
    if (soort === "grootste") {
      const maks = data[data.length - 1], min = data[0];
      const antw = keuses(maks, [min, data[data.length - 2], maks % 10]);
      if (!antw) continue;
      return {
        type: "mc",
        prompt: "Wat is die <b>grootste</b> waarde in die diagram?",
        graaf,
        options: antw,
        hint: "Die laaste blaar van die onderste stam.",
        answerLabel: G(maks),
        solution: [{ s: `Onderste ry, laaste blaar: ${G(maks)}.` }],
      };
    }
    const v = pick(data);
    const antw = keuses(v, [Math.floor(v / 10), v % 10, v + 10]);
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Die sleutel sê ${Math.floor(v / 10)} | ${v % 10} beteken ${v}. Watter waarde is <b>stam ${Math.floor(v / 10)}, blaar ${v % 10}</b>?`,
      graaf,
      options: antw,
      hint: "Die stam is die tiene en die blaar is die ene — sit hulle langs mekaar.",
      answerLabel: G(v),
      solution: [{ s: `Stam ${Math.floor(v / 10)} en blaar ${v % 10} gee ${G(v)}.` }],
    };
  }
  return null;
};

const histogramModaal = () => {
  for (let poging = 0; poging < 60; poging++) {
    const cls = klasData();
    const maks = Math.max(...cls.map(c => c.freq));
    if (cls.filter(c => c.freq === maks).length > 1) continue;
    const modaal = cls.find(c => c.freq === maks);
    const naam = c => `${G(c.lower)} – ${G(c.upper)}`;
    return {
      type: "mc",
      prompt: "Watter interval is die <b>modusinterval</b>?",
      /* GEEN `title` nie: die gekopieerde enjin sit die astitel op yBase + 30,
         en by 'n histogram is dit presies die onderrand van die viewBox, dus
         word dit afgesny. Die byskrif onder die grafiek doen dieselfde werk
         en word nie afgesny nie. (Gemeet 2026-08-28: 25 uit 25 afgesny.) */
      graaf: renderGraph({ type: "hist", classes: cls }),
      graafByskrif: "Toetspunte. 'n Histogram se stawe raak aan mekaar, want die data is kontinu.",
      options: woordKeuses(naam(modaal), shuffled(cls.filter(c => c !== modaal)).slice(0, 3).map(naam)),
      hint: "Die modusinterval is die hoogste staaf.",
      answerLabel: naam(modaal),
      solution: [{ s: `Die hoogste staaf is ${naam(modaal)}, met ${G(maks)}.` }],
    };
  }
  return null;
};

const boksSnorLees = () => {
  for (let poging = 0; poging < 60; poging++) {
    const five = boksData();
    const { q1, med, q3 } = five;
    const waardes = [five.min, five.q1, five.med, five.q3, five.max];

    const watter = pick([
      { naam: "die mediaan", v: med, wenk: "Die mediaan is die streep BINNE die boks." },
      { naam: "Q1", v: q1, wenk: "Q1 is die linkerkant van die boks." },
      { naam: "Q3", v: q3, wenk: "Q3 is die regterkant van die boks." },
      { naam: "die kleinste waarde", v: five.min, wenk: "Die punt heel links, aan die einde van die snor." },
      { naam: "die grootste waarde", v: five.max, wenk: "Die punt heel regs, aan die einde van die snor." },
    ]);
    const antw = keuses(watter.v, waardes.filter(v => v !== watter.v));
    if (!antw) continue;
    return {
      type: "mc",
      prompt: `Lees <b>${watter.naam}</b> van die boks-en-snor af.`,
      graaf: renderGraph({ type: "box", five }),
      graafByskrif: "Die 5-getalsamevatting: min · Q1 · mediaan · Q3 · maks.",
      options: antw,
      hint: watter.wenk,
      answerLabel: G(watter.v),
      solution: [{ s: `${watter.naam} = ${G(watter.v)}` }],
    };
  }
  return null;
};

const sirkelGrootste = () => {
  const d = sirkelData();
  const gesorteer = d.sektore.slice().sort((a, b) => b.freq - a.freq);
  const reg = gesorteer[0];
  return {
    type: "mc",
    prompt: "Wat is die <b>algemeenste</b> manier van vervoer?",
    graaf: tekenSirkel(d),
    options: woordKeuses(reg.naam, d.sektore.filter(s => s !== reg).map(s => s.naam).slice(0, 3)),
    hint: "Die grootste sektor — die grootste sny van die koek.",
    answerLabel: reg.naam,
    solution: [{ s: `${reg.naam} beslaan die grootste deel.` }],
  };
};

/* ============================================================
   2. KETTINGS
   ============================================================ */

const sirkelHoek = () => {
  for (let poging = 0; poging < 80; poging++) {
    const d = sirkelData();
    const sek = meetSektore(d);
    const k = pick(sek);
    const totaal = d.sektore.reduce((s, x) => s + x.freq, 0);
    const hoek = Math.round(k.hoek);

    const kTot = keuses(totaal, [totaal - k.freq, k.freq, d.sektore.length]);
    const kHoek = keuses(hoek, [k.freq / totaal * 180, k.freq / totaal * 100, 360 - hoek]);
    if (!kTot || !kHoek) continue;

    return {
      type: "steps",
      prompt: `Die tabel word as 'n sirkelgrafiek geteken. Werk die <b>sektorhoek</b> vir ${k.naam} uit.`
        + `<table class="dtab"><tr><th>Manier</th><th>Frekwensie</th></tr>`
        + d.sektore.map(s => `<tr><td>${s.naam}</td><td>${G(s.freq)}</td></tr>`).join("")
        + `<tr class="tot"><td>Totaal</td><td>${G(totaal)}</td></tr></table>`,
      hint: "hoek = (frekwensie ÷ totaal) × 360°",
      steps: [
        {
          prompt: "Wat is die <b>totaal</b>?",
          options: kTot,
          note: `Al die frekwensies bymekaar: <b>${G(totaal)}</b>`,
        },
        {
          prompt: "Watter berekening gee die sektorhoek?",
          options: woordKeuses("(frekwensie ÷ totaal) × 360°", [
            "(frekwensie ÷ totaal) × 100", "(totaal ÷ frekwensie) × 360°", "frekwensie × 360°",
          ]),
          note: "'n Hele sirkel is 360°, en elke sektor kry sy deel daarvan.",
        },
        {
          prompt: `Bereken die hoek vir ${k.naam}.`,
          options: kHoek,
          note: `(${G(k.freq)} ÷ ${G(totaal)}) × 360° = <b>${G(hoek)}°</b>`,
        },
      ],
    };
  }
  return null;
};

const persentasieToename = () => {
  for (let poging = 0; poging < 80; poging++) {
    const d = lynData();
    const i = randInt(0, d.punte.length - 2);
    const van = d.punte[i], na = d.punte[i + 1];
    if (na.waarde <= van.waarde) continue;
    const toename = na.waarde - van.waarde;
    const pers = toename / van.waarde * 100;

    const kToe = keuses(toename, [na.waarde + van.waarde, na.waarde, van.waarde]);
    const kPers = keuses(pers, [toename / na.waarde * 100, toename, pers / 2]);
    if (!kToe || !kPers) continue;

    return {
      type: "steps",
      prompt: `Werk die <b>persentasie toename</b> van ${van.naam} tot ${na.naam} uit.`,
      graaf: tekenLyn(d),
      hint: "Eers die toename, dan die toename as 'n persentasie van waar jy BEGIN het.",
      steps: [
        {
          prompt: `Hoeveel het dit van ${van.naam} tot ${na.naam} toegeneem?`,
          options: kToe,
          note: `${G(na.waarde)} − ${G(van.waarde)} = <b>${G(toename)}</b>`,
        },
        {
          prompt: "Deel deur watter getal om die persentasie te kry?",
          options: woordKeuses(`${G(van.waarde)} — die oorspronklike waarde`, [
            `${G(na.waarde)} — die nuwe waarde`, `${G(toename)} — die toename`, "100",
          ]),
          note: "'n Persentasie toename word altyd aan die OORSPRONKLIKE waarde gemeet.",
        },
        {
          prompt: "Skryf dit as 'n persentasie.",
          options: kPers,
          note: `(${G(toename)} ÷ ${G(van.waarde)}) × 100 = <b>${G(pers)}%</b>`,
        },
      ],
    };
  }
  return null;
};

const boksSnorIkv = () => {
  for (let poging = 0; poging < 80; poging++) {
    const five = boksData();
    const { q1, med, q3 } = five;

    const kQ1 = keuses(q1, [med, five.min, q3]);
    const kQ3 = keuses(q3, [med, five.max, q1]);
    const kIkv = keuses(q3 - q1, [q3 + q1, five.max - five.min, med]);
    if (!kQ1 || !kQ3 || !kIkv) continue;

    return {
      type: "steps",
      prompt: "Werk die <b>IKV</b> uit die boks-en-snor uit.",
      graaf: renderGraph({ type: "box", five }),
      hint: "Die boks se twee kante is Q1 en Q3. IKV = Q3 − Q1.",
      steps: [
        { prompt: "Wat is <b>Q1</b> — die linkerkant van die boks?", options: kQ1, note: `Q1 = <b>${G(q1)}</b>` },
        { prompt: "Wat is <b>Q3</b> — die regterkant van die boks?", options: kQ3, note: `Q3 = <b>${G(q3)}</b>` },
        { prompt: "Bereken die IKV.", options: kIkv, note: `IKV = ${G(q3)} − ${G(q1)} = <b>${G(q3 - q1)}</b>` },
      ],
    };
  }
  return null;
};

/* ============================================================
   3. TEORIE
   ============================================================ */

const watterGrafiek = () => {
  const g = pick([
    { v: "Gunsteling sport van 30 leerders (diskrete, kategoriese data)", a: "'n staafgrafiek, met gapings tussen die stawe" },
    { v: "Massa in kilogram, in klasse gegroepeer (kontinue data)", a: "'n histogram, met stawe wat aan mekaar raak" },
    { v: "Die temperatuur elke twee uur deur die dag", a: "'n lyngrafiek" },
    { v: "Hoe 180 leerders se vervoer die geheel opdeel", a: "'n sirkelgrafiek" },
  ]);
  const almal = ["'n staafgrafiek, met gapings tussen die stawe", "'n histogram, met stawe wat aan mekaar raak",
                 "'n lyngrafiek", "'n sirkelgrafiek"];
  return {
    type: "mc",
    prompt: `Watter grafiek pas die beste?<br><b>${g.v}</b>`,
    options: woordKeuses(g.a, almal.filter(x => x !== g.a)),
    hint: "Diskreet → staaf mét gapings. Kontinu → histogram, stawe raak. Oor tyd → lyn. Dele van 'n geheel → sirkel.",
    answerLabel: g.a,
    solution: [{ s: g.a }],
  };
};

const gapings = () => ({
  type: "mc",
  prompt: "Hoekom het 'n <b>staafgrafiek</b> gapings tussen die stawe, maar 'n <b>histogram</b> nie?",
  options: woordKeuses("want 'n staafgrafiek wys losstaande kategorieë, en 'n histogram wys kontinue data wat aanmekaar loop", [
    "want 'n histogram het altyd meer stawe",
    "want dit lyk net mooier so",
    "want 'n staafgrafiek se stawe is smaller",
  ]),
  hint: "Tussen 'Sokker' en 'Netbal' is daar niks — tussen 20 kg en 30 kg is daar alles.",
  answerLabel: "kategorieë staan los; kontinue data loop aanmekaar",
  solution: [{ s: "Die gaping sê: hier is niks tussenin nie." }],
});

const sleutelVraag = () => {
  const v = randInt(21, 78);
  return {
    type: "mc",
    prompt: `In 'n stam-en-blaardiagram beteken die sleutel <b>${Math.floor(v / 10)} | ${v % 10} = ${v}</b>.<br>Wat is die <b>stam</b>?`,
    options: woordKeuses("die tiene", ["die ene", "die frekwensie", "die totaal"]),
    hint: "Eers die stam (tiene), dan die blaar (ene).",
    answerLabel: "die tiene",
    solution: [{ s: `By ${v} is ${Math.floor(v / 10)} die stam en ${v % 10} die blaar.` }],
  };
};

const sirkelTotaalVraag = () => ({
  type: "mc",
  prompt: "Die sektorhoeke van 'n sirkelgrafiek moet altyd optel tot…",
  options: woordKeuses("360°", ["100°", "180°", "die totale frekwensie"]),
  hint: "'n Volle sirkel.",
  answerLabel: "360°",
  solution: [{ s: "Elke sektor is 'n deel van die volle 360°." }],
});

const lynGebruik = () => ({
  type: "mc",
  prompt: "Waarvoor gebruik 'n mens 'n <b>lyngrafiek</b> die beste?",
  options: woordKeuses("om verandering of neigings oor tyd te wys", [
    "om dele van 'n geheel te wys",
    "om kategorieë te vergelyk",
    "om kwartiele te wys",
  ]),
  hint: "Die punte word verbind — dit vertel 'n storie van links na regs.",
  answerLabel: "verandering oor tyd",
  solution: [{ s: "Dele van 'n geheel is 'n sirkelgrafiek; kwartiele is 'n boks-en-snor." }],
});

const asseBenoem = () => ({
  type: "mc",
  prompt: "Wat moet ALTYD by 'n grafiek wees, hoe mooi dit ook al lyk?",
  options: woordKeuses("byskrifte op albei asse", [
    "kleur", "'n sleutel by elke grafiek", "'n rooster agter die stawe",
  ]),
  hint: "Sonder byskrifte weet niemand wat die getalle beteken nie.",
  answerLabel: "byskrifte op albei asse",
  solution: [{ s: "Benoem albei asse — dis punte in die vraestel." }],
});

/* ============================================================
   DIE RONDTE
   ============================================================ */

const AFLEES = [staafLees, lynLees, dstaafVerskil, stamBlaarLees, histogramModaal, boksSnorLees, sirkelGrootste];
const KETTINGS = [sirkelHoek, persentasieToename, boksSnorIkv];
const TEORIE = [watterGrafiek, gapings, sleutelVraag, sirkelTotaalVraag, lynGebruik, asseBenoem];

export const ALLE_VAARDIGHEDE = {
  staafLees, lynLees, dstaafVerskil, stamBlaarLees, histogramModaal, boksSnorLees, sirkelGrootste,
  sirkelHoek, persentasieToename, boksSnorIkv,
  watterGrafiek, gapings, sleutelVraag, sirkelTotaalVraag, lynGebruik, asseBenoem,
};

function rol(...gens) {
  for (const g of gens) { const q = g(); if (q) return q; }
  return gapings();
}

export const rondte3 = {
  id: "r3",
  titel: "Grafieke",
  blurb: "Staaf, histogram, lyn, sirkel, stam-en-blaar en boks-en-snor — aflees, en weet watter een waar hoort.",
  lengte: 13,

  bou() {
    const vrae = [];
    // 1–6 · ses aflees-vrae, elkeen 'n ander soort grafiek
    shuffled(AFLEES).slice(0, 6).forEach(g => vrae.push(rol(g, ...AFLEES)));
    // 7–9 · al drie kettings
    shuffled(KETTINGS).forEach(g => vrae.push(rol(g, ...KETTINGS)));
    // 10–13 · vier teorievrae
    shuffled(TEORIE).slice(0, 4).forEach(g => vrae.push(rol(g, ...TEORIE)));
    return vrae;
  },
};
