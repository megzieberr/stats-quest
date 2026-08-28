/* ============================================================
   VRAAG-KOMPONENTE
   ------------------------------------------------------------
   Stats Quest se eie, skraal weergawe van Blipwork se questions.js.
   Blipwork s'n is 1038 reëls en dra tipes wat ons nie het nie (tap,
   venn, tree, trig, driehoeke …) plus 'n hele klomp Blipwork-
   afhanklikhede. Hier hou ons net vier tipes:

     mc      — meerkeuse            (die GEC-vraestel se vorm)
     yesno   — waar / onwaar
     calcdo  — doen dit op die sakrekenaar (hy druk die regte sleutels)
     steps   — een vraag uit 'n ketting subvrae, elk ÉÉN stap

   Die CSS-klasname is presies Blipwork s'n (.q, .q-prompt, .opt,
   .feedback, .sol-step …) sodat dit identies lyk — css/styles.css is
   die onveranderde kopie.

   ⚠️ 'n Verkeerde antwoord wys AMBER (.feedback.soft), nie rooi nie.
   Megan se beslissing in Blipwork: "I actually skrikked when it turned
   red" — en hierdie leerder het vandag reeds oorweldig gelyk met
   splinternuwe werk. Dit is steeds duidelik verkeerd; dit skree net nie.
   ============================================================ */
import { el, clear, xbarHtml, fracHtml, formulaHtml } from "./ui.js";
import { mountCalculator } from "./calculator.js";

const fmt = x => formulaHtml(fracHtml(xbarHtml(x == null ? "" : String(x))));

/* ------------------------------------------------------------
   Is die sakrekenaar-doelwit bereik?
   ------------------------------------------------------------
   `flags` onthou mylpale wat verbygaan (die skoonmaak gebeur en dan
   is die skerm weer leeg, so 'n blote toestandkontrole sou dit mis).
   `s` is die sakrekenaar se huidige toestand.

   ⚠️ Die "data"-doelwit vergelyk {x, f}-PARE, nie net die waardes nie.
   Blipwork s'n kyk net na d.x — met FREQ aan sou 'n frekwensietabel
   dus geslaag het met heeltemal verkeerde frekwensies. Rondte 2 hang
   hieraan. (Blipwork se eie questions.js het dieselfde regstelling
   nodig — sien PROJECT-PLAN.md §5.3.)
   ------------------------------------------------------------ */
function doelBereik(q, flags, s) {
  const g = q.goal;
  if (!g) return false;

  if (g.type === "clear")    return flags.skoongemaak;
  if (g.type === "statMode") return flags.statModus || s.mode === "STAT";

  /* FREQ moet die MYLPAAL wees, nie die toestand nie. Die sakrekenaar begin
     met freqOn === false, dus sou "sit FREQ af" onmiddellik geslaag het
     sonder dat hy 'n enkele knoppie druk. Ons eis dus dat hy werklik deur
     SETUP → STAT → ON/OFF geloop het. */
  if (g.type === "freq")     return flags.freqGestel === !!g.on;

  if (g.type === "data") {
    /* moetRedigeer: die eindtoestand is NIE genoeg nie. 'n Leerder (en ons eie
       toetsbank, 2026-08-28) kan die tabel uitvee en alles oortik en by presies
       dieselfde getalle uitkom sonder om ooit terug boontoe te gaan. Ons eis dus
       die "edit"-mylpaal — die sakrekenaar vuur dit net wanneer 'n sel wat reeds
       'n waarde gehad het, oorgeskryf word. */
    if (g.moetRedigeer && !flags.geredigeer) return false;

    const wag = g.expect.slice().sort((a, b) => a - b).join(",");
    const het = s.data.map(d => d.x).sort((a, b) => a - b).join(",");
    if (wag !== het) return false;
    if (!g.freq) return true;
    // frekwensies tel ook: vergelyk x→f, onafhanklik van die rye se volgorde
    const wagF = new Map(g.expect.map((x, i) => [x, g.freq[i]]));
    return s.data.every(d => wagF.get(d.x) === (d.f ?? 1)) && s.data.length === g.expect.length;
  }

  if (g.type === "stat") {
    const tol = g.tol == null ? 1e-6 : g.tol;
    const laaste = flags.laasteStat;
    return !!(laaste && laaste.tok === g.tok && laaste.value != null
              && Math.abs(laaste.value - g.value) <= tol);
  }
  return false;
}

/* ============================================================
   mountQuestion(host, q, handlers)
     handlers.onResult(reg)   — een keer, met die EERSTE antwoord
     handlers.onContinue()    — "Volgende →"
   ============================================================ */
export function mountQuestion(host, q, handlers = {}) {
  clear(host);
  const root = el("div", "q");
  if (q.prompt) root.appendChild(el("p", "q-prompt", fmt(q.prompt)));

  /* q.graaf is klaar-gemaakte HTML (SVG of 'n tabel) uit
     js/engine/g9-grafieke.js of die gekopieerde stats-graph.js. Dit sit
     tussen die vraag en die antwoorde, waar hy dit kan sien terwyl hy kies. */
  if (q.graaf) {
    const gw = el("div", "q-graaf");
    gw.innerHTML = q.graaf + (q.graafByskrif ? `<div class="cap muted small">${fmt(q.graafByskrif)}</div>` : "");
    root.appendChild(gw);
  }

  const inputHost = el("div", "q-input");
  root.appendChild(inputHost);

  const hintBox = el("div", "hint-box"); hintBox.hidden = true;
  hintBox.innerHTML = `<span class="tag">WENK</span>${fmt(q.hint || "Werk die stappe een vir een deur.")}`;
  const helpRow = el("div", "help-row");
  const hintBtn = el("button", "btn ghost small", "💡 Wenk");
  hintBtn.addEventListener("click", () => { hintBox.hidden = false; hintBtn.disabled = true; });
  helpRow.appendChild(hintBtn);

  /* ── "Ek's verlore" — die stappe weer ──────────────────────
     Anders as die Wenk is hierdie knoppie nie eenmalig nie: hy skakel aan en
     af, en hy bly staan nádat die vraag geantwoord is. Iemand wat halfpad deur
     'n sleutelvolgorde die draad byster raak, moet dit kan terugkry sonder om
     die vraag te verloor.

     Hy wys NOOIT die antwoord nie. By 'n calcdo-vraag is q.solution suiwer
     metode ("Druk SHIFT, 1"), so daardie stappe wys volledig. By elke ander
     vraagsoort staan die antwoord self in q.solution — "Die grootste
     frekwensie is 7, by 20–29" — en 'n knoppie wat jy enige oomblik kan druk
     mag dit nie gee nie. Daar wys ons dus die taak en die wenk, nie q.solution
     nie. */
  const verloreBox = el("div", "hint-box verlore"); verloreBox.hidden = true;
  verloreBox.innerHTML = verloreHtml();
  const verloreBtn = el("button", "btn ghost small hbtn-lost", "🆘 Ek's verlore");
  verloreBtn.addEventListener("click", () => {
    verloreBox.hidden = !verloreBox.hidden;
    if (!verloreBox.hidden) verloreBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  helpRow.appendChild(verloreBtn);

  const feedback = el("div", "feedback"); feedback.hidden = true;

  root.appendChild(hintBox);
  root.appendChild(verloreBox);
  root.appendChild(helpRow);
  root.appendChild(feedback);
  host.appendChild(root);

  let geantwoord = false;

  /* Die inhoud van die "Ek's verlore"-paneel. Sien die kommentaar by die
     knoppie hierbo vir waarom q.solution net by calcdo ingaan. */
  function verloreHtml() {
    let h = `<span class="tag">STAPPE</span>`;
    if (q.task) h += `<div class="v-lyn">${fmt(q.task)}</div>`;
    h += `<div class="v-lyn">${fmt(q.hint || "Werk die stappe een vir een deur.")}</div>`;
    if (q.type === "calcdo" && Array.isArray(q.solution) && q.solution.length) {
      h += `<ol class="v-stappe">` + q.solution.map(s =>
        `<li>${fmt(s.s)}${s.r ? ` <span class="v-rede">${fmt(s.r)}</span>` : ""}</li>`).join("") + `</ol>`;
    }
    return h;
  }

  function oplossingHtml() {
    let html = "";
    if (q.answerLabel != null) html += `<div class="fb-answer"><b>Antwoord:</b> ${fmt(q.answerLabel)}</div>`;
    if (Array.isArray(q.solution) && q.solution.length) {
      html += `<div class="sol">` + q.solution.map(s =>
        `<div class="sol-step"><span class="s">${fmt(s.s)}</span>${s.r ? `<span class="r">${fmt(s.r)}</span>` : ""}</div>`
      ).join("") + `</div>`;
    }
    return html;
  }

  function commit(reg) {
    if (geantwoord) return;
    geantwoord = true;
    handlers.onResult && handlers.onResult(reg);

    hintBtn.style.display = "none";
    feedback.hidden = false;
    feedback.classList.add(reg ? "good" : "soft");          // amber, nie rooi nie
    feedback.innerHTML = `<div class="fb-head">${reg ? "✓ Reg!" : "Amper — kom ons kyk"}</div>`
      + (reg ? "" : oplossingHtml());

    const foot = el("div", "fb-foot");
    const next = el("button", "btn primary", "Volgende →");
    next.addEventListener("click", () => handlers.onContinue && handlers.onContinue());
    foot.appendChild(next);
    feedback.appendChild(foot);
    next.focus();
  }

  // ---------------- meerkeuse ----------------
  if (q.type === "mc") {
    const opts = el("div", "q-options");
    q.options.forEach(o => {
      const b = el("button", "opt", fmt(o.label));
      b.addEventListener("click", () => {
        if (geantwoord) return;
        [...opts.children].forEach((x, i) => {
          x.disabled = true;
          if (q.options[i].correct) x.classList.add("is-correct");
        });
        if (!o.correct) b.classList.add("is-wrong");
        commit(!!o.correct);
      });
      opts.appendChild(b);
    });
    inputHost.appendChild(opts);
  }

  // ---------------- waar / onwaar ----------------
  else if (q.type === "yesno") {
    const opts = el("div", "q-options yesno");
    [["Waar", true], ["Onwaar", false]].forEach(([label, val]) => {
      const b = el("button", "opt big", label);
      b.addEventListener("click", () => {
        if (geantwoord) return;
        const ok = (val === !!q.yes);
        [...opts.children].forEach(x => x.disabled = true);
        b.classList.add(ok ? "is-correct" : "is-wrong");
        commit(ok);
      });
      opts.appendChild(b);
    });
    inputHost.appendChild(opts);
  }

  // ---------------- doen dit op die sakrekenaar ----------------
  else if (q.type === "calcdo") {
    if (q.task) inputHost.appendChild(el("p", "q-task", fmt(q.task)));
    const calcBox = el("div", "q-calc");
    inputHost.appendChild(calcBox);

    const checkRow = el("div", "q-check");
    const checkBtn = el("button", "btn primary big", "Kyk of dit reg is");
    checkRow.appendChild(checkBtn);
    inputHost.appendChild(checkRow);

    const flags = { skoongemaak: false, statModus: false, freqGestel: null, laasteStat: null, geredigeer: false };
    const api = mountCalculator(calcBox, {
      setup: q.setup,
      onEvent(type, p) {
        if (type === "clear") flags.skoongemaak = true;
        else if (type === "statMode") flags.statModus = true;
        else if (type === "freq") flags.freqGestel = p;
        else if (type === "stat") flags.laasteStat = p;
        else if (type === "edit") flags.geredigeer = true;
      },
    });

    checkBtn.addEventListener("click", () => {
      if (geantwoord) return;
      const reg = doelBereik(q, flags, api.state());
      calcBox.classList.add("locked");
      checkBtn.disabled = true;
      checkRow.remove();
      commit(reg);
    });
  }

  // ---------------- ketting van subvrae ----------------
  else if (q.type === "steps") {
    mountSteps(inputHost, q, commit);
  }

  return root;
}

/* ------------------------------------------------------------
   STEPS — een vraag, 'n ketting subvrae, elk presies ÉÉN stap.
   Megan se reël: nooit meer as een stap per vraag nie.

   Elke stap wys as 'n eie blokkie. 'n Verkeerde stap wys dadelik die
   regte antwoord en gaan dan aan — hy bly nie vasgevang nie. Die hele
   ketting tel as REG net as elke stap eerste keer reg was.
   ------------------------------------------------------------ */
function mountSteps(host, q, commit) {
  const wrap = el("div", "steps");
  host.appendChild(wrap);
  let i = 0, alleReg = true;

  function volgende() {
    if (i >= q.steps.length) { commit(alleReg); return; }
    const st = q.steps[i];
    const box = el("div", "step");
    box.appendChild(el("p", "step-prompt", `<span class="step-n">${i + 1}</span>${fmt(st.prompt)}`));

    const opts = el("div", "q-options");
    st.options.forEach(o => {
      const b = el("button", "opt", fmt(o.label));
      b.addEventListener("click", () => {
        [...opts.children].forEach((x, k) => {
          x.disabled = true;
          if (st.options[k].correct) x.classList.add("is-correct");
        });
        if (!o.correct) { b.classList.add("is-wrong"); alleReg = false; }
        if (st.note) box.appendChild(el("p", "step-note muted small", fmt(st.note)));
        i++;
        volgende();
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    wrap.appendChild(box);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  volgende();
}
