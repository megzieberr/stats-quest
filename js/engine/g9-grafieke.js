/* ============================================================
   GRAAD 9 GRAFIEK-ENJIN — Stats Quest s'n, NIE 'n kopie nie
   ------------------------------------------------------------
   js/engine/stats-graph.js is 'n woordelikse kopie uit Blipwork en
   mag nie geredigeer word nie. Dit teken histogram, boks-en-snor,
   ogief en getallelyn — alles wat Graad 11 nodig het.

   Graad 9 het nog vier soorte nodig wat Blipwork nooit sal gebruik
   nie: staafgrafiek (mét gapings), dubbelstaafgrafiek, lyngrafiek en
   sirkelgrafiek. Dié hoort dus HIER, in ons eie lêer, eerder as dat
   ons haar lewende Graad 11-app volpak met kode wat dit nie gebruik
   nie. Stam-en-blaar is nie SVG nie — dis 'n tabel.

   Alles gebruik dieselfde .sg-*-klasse as die gekopieerde enjin, so
   dit lyk soos een stel grafieke en nie soos twee nie.

   ELKE tekenaar het 'n maat-funksie (meetStaaf, meetLyn, meetSektore)
   wat die PIKSELS terugvertaal na waardes. Die toetsbank gebruik dit
   om te bewys dat 'n staaf van 45 werklik op 45 lees — 'n grafiek wat
   mooi lyk maar verkeerd meet, is erger as geen grafiek nie.
   ============================================================ */

const N = v => Math.round(v * 100) / 100;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/* Afrikaanse getalvorm: desimale komma */
const G = (v, dp = 0) => (Math.round(v * 10 ** dp) / 10 ** dp).toFixed(dp).replace(".", ",");

function skaal(d0, d1, p0, p1) {
  const m = (p1 - p0) / (d1 - d0 || 1);
  return { toPx: v => p0 + (v - d0) * m, toVal: p => d0 + (p - p0) / m };
}
/* ------------------------------------------------------------
   NETJIESE AS — 'n VASTE stap uit {5, 10, 20, 50, …}, nooit 'n vreemde
   "2,5"-stap nie. Dit is die kontrak wat r3-grafieke.js se
   uniekeVeelvoude(...) gebruik om waardes te GENEREER: elke generator
   kies self 'n boonste grens binne een van dié emmers, roep graad9Stap()
   op DIESELFDE grens, en snap sy waardes na veelvoude van die stap wat
   hierdie funksie sál kies. Só bly die tekening en die datastel altyd
   dieselfde stap gebruik — 'n waarde wat nie op 'n sigbare roosterlyn
   val nie, kan gewoon nie ontstaan nie.
   ------------------------------------------------------------ */
export function graad9Stap(maks) {
  const m = Math.max(maks, 1);
  if (m <= 40) return 5;
  if (m <= 90) return 10;
  if (m <= 200) return 20;
  return 50;
}
function graad9As(maks) {
  const stap = graad9Stap(maks);
  return { min: 0, max: Math.ceil(Math.max(maks, 1) / stap) * stap, step: stap };
}
const lyn = (x1, y1, x2, y2, k) => `<line class="${k}" x1="${N(x1)}" y1="${N(y1)}" x2="${N(x2)}" y2="${N(y2)}"/>`;
const teks = (x, y, s, k, a = "middle") => `<text class="${k}" x="${N(x)}" y="${N(y)}" text-anchor="${a}">${esc(s)}</text>`;
const wrap = (W, H, binne, k = "") =>
  `<svg class="sg ${k}" viewBox="0 0 ${W} ${H}" role="img" preserveAspectRatio="xMidYMid meet">${binne}</svg>`;

/* ------------------------------------------------------------
   ROOSTERLYNE — een lyn by ELKE stap, altyd. 'n Grafiek met 12 of meer
   lyne sou etikette laat oorvleuel, so dán word net elke tweede een
   benoem — maar die lyn self word nooit oorgeslaan nie (dis wat sigbaar
   maak dat 'n staaf van 34 tussen twee lyne lê, nie op nommer 30 nie).
   sg-grid-g9 (css/quest.css) is doelbewus SIGBAAR op die naswart
   agtergrond — die gekopieerde .sg-grid uit styles.css is te vaal.
   ------------------------------------------------------------ */
function roosterLyne(yAs, sy, L, R, W) {
  const aantalLyne = Math.round((yAs.max - yAs.min) / yAs.step) + 1;
  const etiketElke = aantalLyne >= 12 ? 2 : 1;
  let uit = "", i = 0;
  for (let v = yAs.min; v <= yAs.max + 1e-9; v += yAs.step, i++) {
    const y = sy.toPx(v);
    uit += lyn(L, y, W - R, y, "sg-grid-g9");
    if (i % etiketElke === 0) uit += teks(L - 6, y + 3, G(v), "sg-lab", "end");
  }
  return uit;
}

/* ============================================================
   1 · STAAFGRAFIEK — kategoriese data, MET gapings tussen die stawe
   spec: { kategorieë:[{naam, waarde}], asTitel?, yTitel? }
   ============================================================ */
const STAAF_UITLEG = { W: 360, H: 210, L: 34, R: 12, TOP: 14, ONDER: 42 };

export function meetStaaf(spec) {
  const { W, H, L, R, TOP, ONDER } = STAAF_UITLEG;
  const ks = spec.kategorieë;
  const yAs = graad9As(Math.max(...ks.map(k => k.waarde)));
  const sy = skaal(yAs.min, yAs.max, H - ONDER, TOP);
  const baan = (W - L - R) / ks.length;         // een baan per kategorie
  const gaping = baan * 0.30;                   // DIE GAPING — diskrete data
  const bw = baan - gaping;
  const stawe = ks.map((k, i) => ({
    naam: k.naam, waarde: k.waarde,
    x: L + i * baan + gaping / 2, w: bw,
    yTop: sy.toPx(k.waarde), h: sy.toPx(yAs.min) - sy.toPx(k.waarde),
    midX: L + i * baan + baan / 2,
  }));
  return { W, H, yAs, sy, stawe, yBasis: H - ONDER, gaping, baan };
}

export function tekenStaaf(spec) {
  const g = meetStaaf(spec);
  let uit = roosterLyne(g.yAs, g.sy, STAAF_UITLEG.L, STAAF_UITLEG.R, g.W);
  g.stawe.forEach(b => {
    uit += `<rect class="sg-bar" x="${N(b.x)}" y="${N(b.yTop)}" width="${N(b.w)}" height="${N(b.h)}"/>`;
    uit += teks(b.midX, g.yBasis + 15, b.naam, "sg-lab");
  });
  uit += lyn(STAAF_UITLEG.L, g.yBasis, g.W - STAAF_UITLEG.R, g.yBasis, "sg-axis");
  if (spec.asTitel) uit += teks((STAAF_UITLEG.L + g.W - STAAF_UITLEG.R) / 2, g.yBasis + 33, spec.asTitel, "sg-title");
  return wrap(g.W, g.H, uit, "sg-staaf");
}

/* ============================================================
   2 · DUBBELSTAAFGRAFIEK — twee reekse langs mekaar
   spec: { kategorieë:[{naam, a, b}], reeksA, reeksB, asTitel? }
   ============================================================ */
export function meetDubbelStaaf(spec) {
  const W = 360, H = 225, L = 34, R = 12, TOP = 30, ONDER = 42;
  const ks = spec.kategorieë;
  const yAs = graad9As(Math.max(...ks.flatMap(k => [k.a, k.b])));
  const sy = skaal(yAs.min, yAs.max, H - ONDER, TOP);
  const baan = (W - L - R) / ks.length;
  const gaping = baan * 0.28;
  const bw = (baan - gaping) / 2;
  const stawe = ks.flatMap((k, i) => {
    const x0 = L + i * baan + gaping / 2;
    return [
      { reeks: "a", naam: k.naam, waarde: k.a, x: x0, w: bw, yTop: sy.toPx(k.a), h: sy.toPx(yAs.min) - sy.toPx(k.a) },
      { reeks: "b", naam: k.naam, waarde: k.b, x: x0 + bw, w: bw, yTop: sy.toPx(k.b), h: sy.toPx(yAs.min) - sy.toPx(k.b) },
    ];
  });
  return { W, H, L, R, TOP, ONDER, yAs, sy, stawe, baan, yBasis: H - ONDER, ks };
}

export function tekenDubbelStaaf(spec) {
  const g = meetDubbelStaaf(spec);
  let uit = roosterLyne(g.yAs, g.sy, g.L, g.R, g.W);
  g.stawe.forEach(b => {
    uit += `<rect class="sg-bar ${b.reeks === "b" ? "sg-bar2" : ""}" x="${N(b.x)}" y="${N(b.yTop)}" width="${N(b.w)}" height="${N(b.h)}"/>`;
  });
  g.ks.forEach((k, i) => uit += teks(g.L + i * g.baan + g.baan / 2, g.yBasis + 15, k.naam, "sg-lab"));
  uit += lyn(g.L, g.yBasis, g.W - g.R, g.yBasis, "sg-axis");
  // sleutel bo-aan
  uit += `<rect class="sg-bar" x="${g.L}" y="8" width="10" height="10"/>` + teks(g.L + 15, 17, spec.reeksA, "sg-lab", "start");
  uit += `<rect class="sg-bar sg-bar2" x="${g.L + 90}" y="8" width="10" height="10"/>` + teks(g.L + 105, 17, spec.reeksB, "sg-lab", "start");
  if (spec.asTitel) uit += teks((g.L + g.W - g.R) / 2, g.yBasis + 33, spec.asTitel, "sg-title");
  return wrap(g.W, g.H, uit, "sg-dstaaf");
}

/* ============================================================
   3 · LYNGRAFIEK — verandering oor tyd; punte word verbind
   spec: { punte:[{naam, waarde}], asTitel? }
   ============================================================ */
export function meetLyn(spec) {
  const W = 360, H = 205, L = 34, R = 14, TOP = 14, ONDER = 40;
  const ps = spec.punte;
  const yAs = graad9As(Math.max(...ps.map(p => p.waarde)));
  const sy = skaal(yAs.min, yAs.max, H - ONDER, TOP);
  const sx = skaal(0, ps.length - 1, L + 14, W - R - 14);
  const pxPunte = ps.map((p, i) => ({ ...p, x: sx.toPx(i), y: sy.toPx(p.waarde) }));
  return { W, H, L, R, TOP, ONDER, yAs, sx, sy, pxPunte, yBasis: H - ONDER };
}

export function tekenLyn(spec) {
  const g = meetLyn(spec);
  let uit = roosterLyne(g.yAs, g.sy, g.L, g.R, g.W);
  uit += `<polyline class="sg-line" fill="none" points="${g.pxPunte.map(p => `${N(p.x)},${N(p.y)}`).join(" ")}"/>`;
  g.pxPunte.forEach(p => {
    uit += `<circle class="sg-pt" cx="${N(p.x)}" cy="${N(p.y)}" r="3.4"/>`;
    uit += teks(p.x, g.yBasis + 15, p.naam, "sg-lab");
  });
  uit += lyn(g.L, g.yBasis, g.W - g.R, g.yBasis, "sg-axis");
  if (spec.asTitel) uit += teks((g.L + g.W - g.R) / 2, g.yBasis + 32, spec.asTitel, "sg-title");
  return wrap(g.W, g.H, uit, "sg-lyn");
}

/* ============================================================
   4 · SIRKELGRAFIEK — hoek = (frekwensie ÷ totaal) × 360°
   spec: { sektore:[{naam, freq}] }
   ============================================================ */
export function meetSektore(spec) {
  const totaal = spec.sektore.reduce((s, k) => s + k.freq, 0);
  let loop = -90;                                    // begin bo-aan
  return spec.sektore.map(k => {
    const hoek = k.freq / totaal * 360;
    const s = { naam: k.naam, freq: k.freq, hoek, van: loop, tot: loop + hoek,
                persent: k.freq / totaal * 100 };
    loop += hoek;
    return s;
  });
}

export function tekenSirkel(spec) {
  const W = 360, H = 250, cx = 128, cy = 122, r = 96;
  const sek = meetSektore(spec);
  const pt = (a, straal = r) => {
    const rad = a * Math.PI / 180;
    return [cx + straal * Math.cos(rad), cy + straal * Math.sin(rad)];
  };
  let uit = "";
  sek.forEach((s, i) => {
    if (s.hoek >= 359.999) {
      uit += `<circle class="sg-sek sg-sek${i % 5}" cx="${cx}" cy="${cy}" r="${r}"/>`;
    } else {
      const [x1, y1] = pt(s.van), [x2, y2] = pt(s.tot);
      const groot = s.hoek > 180 ? 1 : 0;
      uit += `<path class="sg-sek sg-sek${i % 5}" d="M ${N(cx)} ${N(cy)} L ${N(x1)} ${N(y1)} A ${r} ${r} 0 ${groot} 1 ${N(x2)} ${N(y2)} Z"/>`;
    }
  });
  // sleutel regs, sodat 'n lang naam nooit oor 'n sektor val
  sek.forEach((s, i) => {
    const y = 34 + i * 22;
    uit += `<rect class="sg-sek sg-sek${i % 5}" x="245" y="${y - 9}" width="11" height="11"/>`;
    uit += teks(262, y, `${s.naam}  ${G(s.persent, 0)}%`, "sg-lab", "start");
  });
  return wrap(W, H, uit, "sg-sirkel");
}

/* ============================================================
   5 · STAM-EN-BLAAR — 'n tabel, nie 'n tekening nie
   data: [12,14,14,17,21,…]   stam = tiene, blaar = ene
   ============================================================ */
export function bouStamBlaar(data) {
  const gesorteer = data.slice().sort((a, b) => a - b);
  const stamme = [...new Set(gesorteer.map(v => Math.floor(v / 10)))];
  return stamme.map(st => ({
    stam: st,
    blare: gesorteer.filter(v => Math.floor(v / 10) === st).map(v => v % 10),
  }));
}

export function tekenStamBlaar(data, sleutelVoorbeeld) {
  const rye = bouStamBlaar(data);
  const v = sleutelVoorbeeld ?? data.slice().sort((a, b) => a - b)[0];
  return `<table class="sb"><tr><th>Stam</th><th>Blaar</th></tr>`
    + rye.map(r => `<tr><td>${r.stam}</td><td>${r.blare.join(" ")}</td></tr>`).join("")
    + `</table><p class="sb-sleutel">Sleutel: ${Math.floor(v / 10)} | ${v % 10} beteken ${v}</p>`;
}

/* ============================================================
   Een ingang, soos stats-graph.js se renderGraph
   ============================================================ */
export function tekenGrafiek(spec) {
  switch (spec.type) {
    case "staaf":    return tekenStaaf(spec);
    case "dstaaf":   return tekenDubbelStaaf(spec);
    case "lyn":      return tekenLyn(spec);
    case "sirkel":   return tekenSirkel(spec);
    case "stamblaar": return tekenStamBlaar(spec.data, spec.sleutel);
    default: return `<p class="muted">onbekende grafiek: ${esc(spec.type)}</p>`;
  }
}
