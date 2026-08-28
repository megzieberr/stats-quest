/* ============================================================
   GEDEELDE HULPMIDDELS vir al die rondtes
   ------------------------------------------------------------
   Getalvorm is AFRIKAANS: desimale KOMMA, nie 'n punt nie. Elke
   getal wat die leerder sien loop deur G() — as dit met 'n punt op
   die skerm beland, is dit 'n fout.
   ============================================================ */
import { randInt, pick, shuffled } from "../ui.js";

/* Getal → string met 'n desimale komma, hoogstens `dp` desimale, en
   sonder nuttelose nulle agteraan (7,50 → 7,5   ·   6,00 → 6). */
/* Die sentinel is doelbewus "NaN" en nie 'n netjiese "—" nie: 'n em-dash is
   ook gewone leesteken in die vraagteks, dus kon die toetsbank nie tussen
   "hier is 'n gedagtestreep" en "hier is 'n stukkende getal" onderskei nie.
   "NaN" is lelik op die skerm — dis die punt. Dit moet skree. */
export function G(x, dp = 2) {
  if (x == null || !Number.isFinite(x)) return "NaN";
  const s = (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp)
    .replace(/0+$/, "").replace(/\.$/, "");
  /* JS gee 'n gewone koppelteken "-" terug. Twee redes om dit na 'n egte
     minusteken "−" (U+2212) te verander:
       1. 'n Blaaier mag 'n reël BREEK ná 'n koppelteken. By 375px het
          "−3,5" as "-" en dan "3,5" op die volgende reël beland — die
          minus het van sy getal af weggeraak. (Gevind 2026-08-28 met die
          uitskieter-ketting, waar die onderste grens dikwels negatief is.)
       2. Die res van die app skryf reeds "Q3 − Q1" met U+2212, so 'n
          koppelteken hier lyk soos 'n ander simbool. */
  return s.replace(".", ",").replace(/^-/, "−");
}

/* 'n Datastel as leesbare lys: 4; 7; 7; 9; 12 */
export function lys(a) { return a.map(v => G(v)).join("; "); }

/* ------------------------------------------------------------
   'n Skoon datastel van n heelgetalle tussen lo en hi.
   Effens herhaalde waardes is GOED — 'n modus moet kan bestaan —
   maar ons wil nie 'n stel wat net uit twee waardes bestaan nie.
   ------------------------------------------------------------ */
export function datastel(n = randInt(7, 9), lo = 2, hi = 18) {
  for (let poging = 0; poging < 200; poging++) {
    const a = Array.from({ length: n }, () => randInt(lo, hi));
    if (new Set(a).size < Math.max(4, n - 3)) continue;     // te min variasie
    return a;
  }
  return Array.from({ length: n }, (_, i) => lo + i);       // val nooit hier uit nie
}

/* ------------------------------------------------------------
   Meerkeuse-opsies bou.
   `reg` is die korrekte waarde; `afleiers` is die tipiese foute.
   Duplikate word weggegooi — 'n afleier wat toevallig dieselfde as
   die antwoord uitkom, maak die vraag onbeantwoordbaar. Kry ons nie
   ten minste 3 verskillende opsies nie, gee ons null terug en die
   generator rol 'n nuwe datastel.
   ------------------------------------------------------------ */
export function keuses(reg, afleiers, dp = 2) {
  const gesien = new Set([G(reg, dp)]);
  const uit = [{ label: G(reg, dp), correct: true }];
  afleiers.forEach(d => {
    if (d == null || !Number.isFinite(d)) return;
    const k = G(d, dp);
    if (gesien.has(k)) return;
    gesien.add(k);
    uit.push({ label: k, correct: false });
  });
  if (uit.length < 3) return null;
  return shuffled(uit.slice(0, 4));
}

/* Meerkeuse met woorde (teorievrae). `reg` is die korrekte string,
   `ander` die res. Altyd geskommel. */
export function woordKeuses(reg, ander) {
  return shuffled([{ label: reg, correct: true }, ...ander.map(a => ({ label: a, correct: false }))]);
}

export { randInt, pick, shuffled };
