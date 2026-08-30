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
import { rondte1 } from "./rondes/r1-ongegroepeer.js";
import { rondte2 } from "./rondes/r2-gegroepeer.js";
import { rondte3 } from "./rondes/r3-grafieke.js";
import { rondte4 } from "./rondes/r4-vraestel.js";

const RONDTES = [rondte1, rondte2, rondte3, rondte4];
const app = document.getElementById("app");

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
      <p class="ronde-gaan">${st ? "Speel weer" : "Begin"} →</p>`;
    kaart.addEventListener("click", () => speel(r));
    v.appendChild(kaart);
  });

  return v;
}

/* ---------------- speel ---------------- */
function speel(ronde) {
  const vrae = ronde.bou();
  let i = 0, punt = 0;

  function toon() {
    const v = view();

    const bar = el("div", "speel-kop");
    bar.innerHTML = `
      <button class="btn ghost small terug">← Tuis</button>
      <span class="vordering">Vraag ${i + 1} van ${vrae.length}</span>
      <span class="telling">${punt} reg</span>`;
    bar.querySelector(".terug").addEventListener("click", () => {
      if (i === 0 || confirm("Die rondte se vordering gaan verlore. Terug tuis toe?")) tuis();
    });
    v.appendChild(bar);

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
  toon();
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
