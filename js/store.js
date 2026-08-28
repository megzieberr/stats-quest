/* ============================================================
   STOOR — vordering op sy eie foon, in localStorage.
   ------------------------------------------------------------
   Geen aanmelding, geen bediener, geen Supabase. Alles bly op die
   toestel waar hy speel. Dit beteken ook: as hy die blaaier se data
   uitvee, is die vordering weg. Dis reg so — dis 'n informele
   oefenspeletjie, nie 'n rekord nie.

   Elke lees en skryf sit in 'n try/catch: 'n privaat venster of 'n
   blaaier wat werfdata blokkeer laat localStorage GOOI, nie net leeg
   teruggee nie. Die app moet dan steeds heeltemal normaal speel —
   net sonder om te onthou.
   ============================================================ */
const KEY = "statsquest.v1";

const EMPTY = {
  rondes: {},   // { r1: { beste: 9, besteUit: 13, laaste: 7, uit: 13, kere: 3 } }
  totaalGespeel: 0,
};

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, rondes: {} };
    const v = JSON.parse(raw);
    const rondes = {};
    for (const [id, r] of Object.entries(v.rondes || {})) {
      // 'n stoorlêer van voor besteUit bestaan het: neem sy ou noemer aan
      rondes[id] = { besteUit: r.uit, ...r };
    }
    return { ...EMPTY, ...v, rondes };
  } catch {
    return { ...EMPTY, rondes: {} };
  }
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stille mislukking is reg */ }
}

/* Skryf een rondte se uitslag weg. Die BESTE telling klim net — dit gaan
   nooit af nie, selfs al speel hy 'n slegter rondte daarna. (Megan se reël
   oor sigbare vordering: net opwaarts, nooit terugstel nie.)

   ⚠️ Die beste telling word saam met SY EIE noemer gestoor. 'n Rondte kan
   langer word (Rondte 1 het van 12 na 13 vrae gegroei toe die Σx- en die
   redigeer-vraag aangeskakel is), en dan is 7/12 en 9/13 nie sonder meer
   vergelykbaar nie. Ons vergelyk dus die BREUKE, en wys die beste as sy eie
   punt/uit-paar. So gaan niks ooit agteruit nie, en niks lieg nie. */
export function recordRonde(rondeId, punt, uit) {
  const s = load();
  const prev = s.rondes[rondeId];
  const vorigeBreuk = prev && prev.besteUit ? prev.beste / prev.besteUit : -1;
  const nuweBreuk = punt / uit;
  const beterNou = nuweBreuk > vorigeBreuk;

  s.rondes[rondeId] = {
    beste: beterNou ? punt : prev.beste,
    besteUit: beterNou ? uit : prev.besteUit,
    laaste: punt,
    uit,
    kere: ((prev && prev.kere) || 0) + 1,
  };
  s.totaalGespeel = (s.totaalGespeel || 0) + 1;
  save(s);
  return s.rondes[rondeId];
}

export function rondeStat(rondeId) {
  return load().rondes[rondeId] || null;
}
