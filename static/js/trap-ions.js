/* Contaminants (with the trap simulation), Bonding and Measure the mass as sub-tabs of the MR-TOF, TOF-ICR, PI-ICR and Penning-trap tools.
   Must run before topic-navigation.js, which connects the buttons and panels made here. The periodic-table panel itself
   (periodic-table.js, about 340 kB, and its data) is loaded when one of the sub-tabs is opened for the first time. */
(() => {
  "use strict";
  const me = document.currentScript; if (!me) return;
  const TOOLS = {"g-mr": ["mr", "tof", "mr"], "g-tof": ["tof", "icr", "tof"], "g-pi": ["pi", "pi", "pi"], "penning-tools": ["penning", "pt", "penning"]};
  const WORDS = {
    en: ["Contaminants & simulation", "Bonding", "Loading…", "This tool could not be loaded. Reload the page to try again.", "Measure the mass"],
    zh: ["污染离子与模拟", "成键", "正在加载…", "无法加载此工具。请刷新页面重试。", "测量质量"],
    fi: ["Epäpuhtaudet ja simulaatio", "Sidokset", "Ladataan…", "Työkalua ei voitu ladata. Lataa sivu uudelleen.", "Mittaa massa"],
    de: ["Verunreinigungen & Simulation", "Bindung", "Wird geladen…", "Dieses Werkzeug konnte nicht geladen werden. Bitte die Seite neu laden.", "Masse messen"],
    ja: ["汚染イオンとシミュレーション", "結合", "読み込み中…", "このツールを読み込めませんでした。ページを再読み込みしてください。", "質量を測る"],
    fr: ["Contaminants et simulation", "Liaison", "Chargement…", "Cet outil n’a pas pu être chargé. Rechargez la page.", "Mesurer la masse"]};
  const lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(), W = WORDS[lang] || WORDS.en;
  const NAMES = {contam: "contaminants", bond: "bonding"};
  const script = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
  let library = null, last = null;
  const load = () => library || (library = (async () => {
    if (!window.ZGPeriodicTable) await script(me.dataset.core);
    if (!window.ZGPeriodicTable.embed) await script(me.dataset.panel);
    return window.ZGPeriodicTable;
  })().catch(e => { library = null; throw e; }));

  // ---- hand the chosen ions to the simulation of the same tool ----
  const fire = (el, ...types) => types.forEach(type => el.dispatchEvent(new Event(type, {bubbles: true})));
  const put = (root, name, value, ...types) => { const el = root.querySelector(`[name="${name}"]`); if (!el || el.disabled) return; if (el.type === "checkbox") el.checked = value; else el.value = String(value); fire(el, ...types); };
  const num = v => Number(Number(v).toPrecision(9));
  const ready = async (root, name) => { for (let i = 0; i < 50 && !root.querySelector(`[name="${name}"]`); i++) await new Promise(r => setTimeout(r, 100)); return root.querySelector(`[name="${name}"]`); };
  const TARGET = {mr: ["g-mr-workbench", "advanced"], tof: ["g-tof-workbench", "advanced"], pi: ["g-pi-classic", "classic"], penning: ["penning-motion-advanced", "advanced"]};
  const simulation = (tool, kind) => {
    const [id, tab] = TARGET[kind], panel = tool.querySelector(`:scope > [data-local-panel="${tab}"]`);
    return {tab, root: panel && (kind === "pi" ? document.getElementById(id) : panel.querySelector("[data-workbench]"))};
  };
  async function send(tool, kind, job) {
    const {tab, root} = simulation(tool, kind);
    if (!job) return !!root;
    if (!root || !(await ready(root, kind === "pi" ? "ions" : "ion-0"))) return;
    tool.querySelector(`:scope > .zg-local-tabs [data-local-tab="${tab}"]`).click();
    if (kind === "pi") {
      put(root, "multi", true, "change");
      put(root, "B-preset", "custom", "change"); put(root, "B", num(job.B), "input", "change");
      put(root, "radius", Math.min(30, job.radius), "input", "change"); put(root, "spot", Math.max(1, Math.min(100, job.spot * 10)), "input", "change");
      put(root, "tacc", Math.max(0.01, Math.min(10000, Number(job.ms.toFixed(2)))), "input", "change");
      put(root, "ions", job.ions.map(x => `${x.text}+${x.q}:${x.w}`).join(", "), "input", "change");
      setTimeout(() => root.querySelector('[data-act="shot"]')?.click(), 600); // the game reads typed ions after 350 ms
    } else {
      const ions = kind === "penning" ? job.ions.slice(0, 1) : job.ions;
      put(root, "number", ions.length, "change");
      ions.forEach((x, i) => { put(root, `charge-${i}`, x.q); put(root, `weight-${i}`, x.w); put(root, `ion-${i}`, x.text, "input", "change"); });
      if (kind === "mr") { // the workbench gives its times for m/q = 100 u
        const m = job.mr;
        for (const [name, v] of [["laps", m.laps], ["lap-time", m.lap / job.scale], ["reference-time", m.through / job.scale], ["delay", m.offset], ["width", m.widthNs], ["broadening", m.broadeningPs], ["energy", 1]]) put(root, name, num(v));
      } else { put(root, "B", num(job.B)); if (kind === "tof") put(root, "T", Math.max(1, Math.min(10000, num(job.ms)))); }
      put(root, "charge-0", ions[0].q, "input", "change");
      if (kind === "tof") root.querySelector('[data-wb="generate"]')?.click();
    }
    root.scrollIntoView({block: "start"});
  }

  // ---- the two sub-tabs ----
  // The next tool starts with the ion, gas and instrument settings last used on this page.
  const KEEP = "z a q exc state attach els atoms text typed combine minor core qmax ppm isob isom mol lib life extra rmr mrCalc tof width lap t0 out grow sep rpt ptCalc b t pr ps ratio ratios logy n axis gap tail bg fit fitw".split(" ");
  function open(tool, name) {
    const own = tool.zgIons, slot = own.slots[name];
    if (own.api) { slot.append(own.root); own.api.open(name); last = own.api; return; }
    if (own.wait) { slot.append(own.root); own.wanted = name; return; }
    own.wanted = name; slot.append(own.root); own.note.textContent = W[2];
    own.wait = load().then(P => P.embed(own.root, {tab: name, view: own.view, send: job => job ? send(tool, own.kind, job) : !!simulation(tool, own.kind).root, from: last && Object.fromEntries(KEEP.map(k => [k, structuredClone(last.state.cont[k])]))}))
      .then(api => { own.api = last = api; if (own.wanted !== name) api.open(own.wanted); })
      .catch(() => { own.wait = null; own.note.textContent = W[3]; own.root.querySelector("[data-pt-app]").replaceChildren(own.note); });
  }
  // Measure the mass (measure-lab.js) has its own data and is loaded the same way.
  let measuring = null;
  function measure(kind, slot) {
    if (slot.childElementCount) return; const note = document.createElement("p"), box = document.createElement("div"); note.setAttribute("role", "status"); note.textContent = W[2]; slot.append(note);
    measuring = measuring || (window.ZGPeriodicTable ? Promise.resolve() : script(me.dataset.core)).then(() => script(me.dataset.measureCore)).then(() => script(me.dataset.measure)).catch(e => { measuring = null; throw e; });
    measuring.then(() => { note.remove(); slot.append(box); return window.ZGMeasureLab.mount(box, {kind, data: me.dataset.src.split("?")[0].replace(/[^/]*$/, "")}); }).catch(() => { if (note.isConnected) { note.textContent = W[3]; } });
  }
  for (const [id, [prefix, view, kind]] of Object.entries(TOOLS)) {
    const tool = document.getElementById(id), bar = tool?.matches("[data-local-tabs]") && tool.querySelector(":scope > .zg-local-tabs");
    if (!bar || tool.zgIons) continue;
    const root = document.createElement("div"), app = document.createElement("div"), note = document.createElement("p");
    root.className = "pt-root"; root.dataset.src = me.dataset.src; root.dataset.lang = lang; app.className = "pt-app"; app.dataset.ptApp = ""; note.className = "zg-muted"; note.dataset.ptStatus = ""; note.setAttribute("role", "status");
    app.append(note); root.append(app);
    tool.zgIons = {view, kind, root, note, slots: {}, api: null, wait: null, wanted: ""};
    ["contam", "bond"].forEach((name, i) => {
      const button = document.createElement("button"), panel = document.createElement("div"), slot = document.createElement("section");
      button.type = "button"; button.className = "zg-btn zg-btn-ghost"; button.id = `${prefix}-${NAMES[name]}-tab`; button.dataset.localTab = NAMES[name]; button.setAttribute("role", "tab"); button.setAttribute("aria-selected", "false"); button.textContent = W[i];
      slot.className = "zg-card g-box"; slot.id = `${kind === "penning" ? "penning" : id}-${NAMES[name]}`; panel.dataset.localPanel = NAMES[name]; panel.hidden = true; panel.append(slot);
      bar.append(button); tool.append(panel); tool.zgIons.slots[name] = slot;
      new MutationObserver(() => { if (!panel.hidden && root.parentNode !== slot) open(tool, name); }).observe(panel, {attributes: true, attributeFilter: ["hidden"]});
    });
    if (me.dataset.measure) {
      const button = document.createElement("button"), panel = document.createElement("div"), slot = document.createElement("section");
      button.type = "button"; button.className = "zg-btn zg-btn-ghost"; button.id = `${prefix}-measure-tab`; button.dataset.localTab = "measure"; button.setAttribute("role", "tab"); button.setAttribute("aria-selected", "false"); button.textContent = W[4];
      slot.className = "zg-card g-box"; slot.id = `${kind === "penning" ? "penning" : id}-measure`; panel.dataset.localPanel = "measure"; panel.hidden = true; panel.append(slot); bar.append(button); tool.append(panel);
      new MutationObserver(() => { if (!panel.hidden) measure(prefix, slot); }).observe(panel, {attributes: true, attributeFilter: ["hidden"]});
    }
    // "Use these elements in Contaminants" in the Bonding tab
    root.addEventListener("zg-pt-tab", e => document.getElementById(`${prefix}-${NAMES[e.detail]}-tab`)?.click());
  }
})();
