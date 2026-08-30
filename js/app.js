/* ============================================================
   STATS QUEST — die app self
   ------------------------------------------------------------
   Drie skerms: tuis → speel → uitslag. Geen roetering, geen
   aanmelding, geen bediener. Vordering in localStorage (js/store.js).

   Die tellings is 'n moedskoppie, nie 'n oordeel nie: die BESTE
   telling klim net en gaan nooit af nie, en 'n verkeerde antwoord
   wys amber met die stappe, nooit rooi nie.
   ============================================================ */
import { el, clear } from "./ui.js";
import { mountQuestion } from "./question.js";
import { recordRonde, rondeStat } from "./store.js";
import { openCalculator } from "./calculator.js";
import { rondte1 } from "./rondes/r1-ongegroepeer.js";
import { rondte2 } from "./rondes/r2-gegroepeer.js";
import { rondte3 } from "./rondes/r3-grafieke.js";
import { rondte4 } from "./rondes/r4-vraestel.js";

const RONDTES = [rondte1, rondte2, rondte3, rondte4];
const app = document.getElementById("app");

/* ------------------------------------------------------------
   VRYE SAKREKENAAR-KNOPPIE (Megan se 2026-08-30 beslissing: die spel
   bestaan sodat hy die sakrekenaar OEFEN, dus moet 'n vrye sakrekenaar
   van ENIGE vraag af bereikbaar wees — nie net by 'n calcdo-vraag met sy
   eie ingeboude toestel nie). Mirror van Blipwork se js/play.js patroon
   (mountCalcFloat + die .calc-btn in die kop-balk, wat openCalculator()
   roep): 'n los, VARS mountCalculator()-instansie in 'n modaal, heeltemal
   apart van 'n calcdo-vraag se eie ingeboude sakrekenaar-instansie — dus
   kan die vrye knoppie nooit 'n calcdo-doelwit se toestand raak nie, al
   is dit oop op presies so 'n vraag. Blipwork hou sy knoppie ook op elke
   vraagtipe sigbaar (nooit weggesteek by calcdo nie), dus doen ons dit
   ook so hier.

   Soos Blipwork: die kop-knoppie (.calc-btn) is die bron van waarheid; 'n
   IntersectionObserver hou dop wanneer DIE een die skerm verlaat en wys
   dan 'n vasgepende dubbelganger (.calc-btn-float) in sy plek, sodat daar
   nooit twee sakrekenaar-knoppies gelyktydig wys nie. */
function mountCalcFloat(host, calcBtn) {
  const calcFloat = el("button", "calc-btn-float", "🧮");
  calcFloat.type = "button";
  calcFloat.title = "Sakrekenaar";
  calcFloat.setAttribute("aria-label", "Maak sakrekenaar oop");
  calcFloat.hidden = true;
  calcFloat.addEventListener("click", () => openCalculator());
  host.appendChild(calcFloat);
  if ("IntersectionObserver" in window) {
    const calcIO = new IntersectionObserver(([entry]) => {
      if (!calcBtn.isConnected) { calcIO.disconnect(); return; }
      calcFloat.hidden = entry.isIntersecting;
    });
    calcIO.observe(calcBtn);
  }
  return calcFloat;
}

function view() {
  clear(app);
  const v = el("main", "view");
  app.appendChild(v);
  return v;
}

/* ---------------- tuis ---------------- */
function tuis() {
  const v = view();

  const kop = el("header", "hero");
  kop.innerHTML = `
    <p class="eyebrow">Graad 9 · GEC</p>
    <h1>Stats Quest</h1>
    <p class="muted">Oefen die sakrekenaarstappe en die teorie. Vars getalle elke keer.</p>`;
  v.appendChild(kop);

  RONDTES.forEach(r => {
    const st = rondeStat(r.id);
    const kaart = el("button", "card ronde-kaart");
    kaart.innerHTML = `
      <div class="ronde-kop">
        <span class="eyebrow">Rondte ${RONDTES.indexOf(r) + 1}</span>
        ${st ? `<span class="beste">Beste ${st.beste}/${st.besteUit}</span>` : `<span class="beste nuut">Nuut</span>`}
      </div>
      <h2>${r.titel}</h2>
      <p class="muted small">${r.blurb}</p>
      ${r.id === "r4" ? `<p class="muted small ronde-wenk">Doen dié een heel laaste — dis die volle vraestel-oefening.</p>` : ""}
      <p class="ronde-gaan">${st ? "Speel weer" : "Begin"} →</p>`;
    kaart.addEventListener("click", () => speel(r));
    v.appendChild(kaart);
  });

  return v;
}

/* ---------------- speel ---------------- */
/* 'n Ronde MAG 'n `intro` reeks kaarte hê ({ titel, html }) — vir stof wat
   hy nog nooit in die klas gehad het nie (gegroepeerde data, veral). Dié
   blaai VOOR vraag 1 deur, raak nooit die telling/pype/vordering nie (dié
   begin eers by toon()), en is nooit 'n hekwagter nie — "Slaan oor →"
   spring reguit in, want hy speel rondtes weer en weer. */
function speel(ronde) {
  const vrae = ronde.bou();
  let i = 0, punt = 0;

  function introKaart(k) {
    const v = view();

    const bar = el("div", "speel-kop");
    bar.innerHTML = `<button class="btn ghost small terug">← Tuis</button>`;
    bar.querySelector(".terug").addEventListener("click", tuis);
    v.appendChild(bar);

    const kort = ronde.intro[k];
    const kaart = el("div", "card intro-kaart");
    kaart.innerHTML = `
      <p class="eyebrow">${ronde.titel}</p>
      <h2>${kort.titel}</h2>
      <div class="intro-lyf">${kort.html}</div>`;
    v.appendChild(kaart);

    const ry = el("div", "uitslag-knoppies");
    const volgende = el("button", "btn primary big", "Volgende →");
    volgende.addEventListener("click", () => (k + 1 < ronde.intro.length) ? introKaart(k + 1) : toon());
    const slaan = el("button", "btn ghost", "Slaan oor →");
    slaan.addEventListener("click", toon);
    ry.appendChild(volgende); ry.appendChild(slaan);
    v.appendChild(ry);

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function toon() {
    const v = view();

    const bar = el("div", "speel-kop");
    bar.innerHTML = `
      <button class="btn ghost small terug">← Tuis</button>
      <span class="vordering">Vraag ${i + 1} van ${vrae.length}</span>
      <button class="calc-btn" title="Sakrekenaar" aria-label="Maak sakrekenaar oop">🧮</button>
      <span class="telling">${punt} reg</span>`;
    bar.querySelector(".terug").addEventListener("click", () => {
      if (i === 0 || confirm("Die rondte se vordering gaan verlore. Terug tuis toe?")) tuis();
    });
    const calcBtn = bar.querySelector(".calc-btn");
    calcBtn.addEventListener("click", () => openCalculator());
    v.appendChild(bar);
    mountCalcFloat(v, calcBtn);

    const spoor = el("div", "spoor");
    spoor.innerHTML = vrae.map((_, k) =>
      `<span class="pip${k < i ? " gedoen" : k === i ? " nou" : ""}"></span>`).join("");
    v.appendChild(spoor);

    const host = el("div", "vraag-host");
    v.appendChild(host);

    mountQuestion(host, vrae[i], {
      onResult(reg) { if (reg) punt++; },
      onContinue() {
        i++;
        if (i >= vrae.length) uitslag(ronde, punt, vrae.length);
        else toon();
      },
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (ronde.intro && ronde.intro.length) introKaart(0); else toon();
}

/* ---------------- uitslag ---------------- */
function uitslag(ronde, punt, uit) {
  const st = recordRonde(ronde.id, punt, uit);
  const v = view();

  const pers = punt / uit;
  const kop = pers === 1 ? "Alles reg!"
            : pers >= 0.75 ? "Mooi gedoen"
            : pers >= 0.5 ? "Op pad"
            : "Nog 'n keer sal help";

  const kaart = el("div", "card uitslag");
  kaart.innerHTML = `
    <p class="eyebrow">${ronde.titel}</p>
    <h1>${punt} / ${uit}</h1>
    <p class="muted">${kop}</p>
    <p class="muted small beste-reël">Jou beste tot dusver: <b>${st.beste}/${st.besteUit}</b>
      &nbsp;·&nbsp; ${st.kere} ${st.kere === 1 ? "keer" : "kere"} gespeel</p>`;
  v.appendChild(kaart);

  const ry = el("div", "uitslag-knoppies");
  const weer = el("button", "btn primary big", "Nog 'n rondte →");
  weer.addEventListener("click", () => speel(ronde));
  const huis = el("button", "btn ghost", "Tuis");
  huis.addEventListener("click", tuis);
  ry.appendChild(weer); ry.appendChild(huis);
  v.appendChild(ry);

  window.scrollTo({ top: 0, behavior: "instant" });
}

tuis();

/* PWA — stil, en dit moet nooit die app kan breek nie */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline-af is reg */ });
  });
}
