"use strict";
/* static/js/page-words.js: the English leftovers of the chart and trap pages in the page language. */
const test = require("node:test");
const assert = require("node:assert/strict");
const {translate, TABLE, LANGS, PATTERNS, SYMBOLS, ELEMENTS} = require("../static/js/page-words.js");

const CJK = /[\u3040-\u30ff\u4e00-\u9fff]/;
const digits = text => (text.match(/\d+/g) || []).sort().join(" ");
/* signs that belong to formulas; order may change with the grammar, the number may not */
const signs = text => [...text].filter(c => "=<>√²×±Δνφσχβπω₊₋→%".includes(c)).sort().join("");
const FILES = ["CSV", "TXT", "JSON", "SVG", "PNG", "PDF"];

test("languages and table rows are complete", () => {
  assert.deepEqual(LANGS, ["zh", "fi", "de", "ja", "fr"]);
  assert.ok(Object.keys(TABLE).length > 500);
  for (const [english, row] of Object.entries(TABLE)) {
    assert.ok(Array.isArray(row) && row.length === 5, english);
    assert.ok(row.some(Boolean), `no translation at all: ${english}`);
    for (const out of row) assert.ok(out === null || typeof out === "string" && out.trim() === out && out.length > 0, english);
    assert.equal(english, english.replace(/\s+/g, " ").trim());
  }
});

test("a translation is never itself an English entry (no loops)", () => {
  for (const [english, row] of Object.entries(TABLE)) row.forEach((out, i) => {
    if (!out) return;
    assert.notEqual(out, english, `${LANGS[i]}: use null for an unchanged word: ${english}`);
    assert.ok(!Object.hasOwn(TABLE, out), `${LANGS[i]}: "${out}" is a key`);
    assert.equal(translate(out, LANGS[i]), out, `${LANGS[i]}: translated twice: ${out}`);
  });
});

test("numbers, formula signs and file types survive", () => {
  for (const [english, row] of Object.entries(TABLE)) row.forEach((out, i) => {
    if (!out) return;
    const where = `${LANGS[i]}: ${english} -> ${out}`;
    const numbers = digits(out.replaceAll("三维", "3D")).split(" ").filter(Boolean), signsLeft = [...signs(out)];
    for (const number of digits(english).split(" ").filter(Boolean)) {
      assert.ok(numbers.includes(number), `${number} missing in ${where}`);
      numbers.splice(numbers.indexOf(number), 1);
    }
    /* Japanese writes the words zero ... four as digits (1 種類, 2 つ) */
    assert.ok(numbers.every(number => LANGS[i] === "ja" ? /^[0-4]$/.test(number) : false), `${numbers} added in ${where}`);
    for (const sign of signs(english)) {
      assert.ok(signsLeft.includes(sign), `${sign} missing in ${where}`);
      signsLeft.splice(signsLeft.indexOf(sign), 1);
    }
    for (const type of FILES) assert.equal(out.includes(type), english.includes(type), where);
  });
});

test("Chinese and Japanese are written in their script, French with its own punctuation", () => {
  for (const [english, [zh, , , ja, fr]] of Object.entries(TABLE)) {
    if (zh) assert.match(zh, CJK, english);
    if (ja) assert.match(ja, CJK, english);
    if (zh) assert.doesNotMatch(zh, /[\u3040-\u30ff]/, `kana in Chinese: ${english}`);
    if (fr) {
      assert.doesNotMatch(fr, /'/, `straight apostrophe: ${fr}`);
      assert.doesNotMatch(fr.replace(/arXiv:\d/g, ""), /[^\s] ?[^\s][^\s:]*[^\s](?<! )[;?!](?=\s|$)/, `no space before ; ? !: ${fr}`);
    }
  }
});

test("texts with numbers", () => {
  const cases = {
    "−3 … +3  ·  7 chains": ["−3 … +3 · 7 条链", "−3 … +3 · Ketjuja: 7", "−3 … +3 · 7 Ketten", "−3 … +3 · 7 系列", "−3 … +3 · 7 chaîne(s)"],
    "Applied policy · Z: 2, 8 · N: 2, 8, 20": ["已应用的方案 · Z: 2, 8 · N: 2, 8, 20", "Käytössä oleva valinta · Z: 2, 8 · N: 2, 8, 20", "Angewendete Festlegung · Z: 2, 8 · N: 2, 8, 20", "適用中の設定 · Z: 2, 8 · N: 2, 8, 20", "Choix appliqué · Z: 2, 8 · N: 2, 8, 20"],
    "Z: added 14; removed none": ["Z：新增 14；移除 无", "Z – lisätty: 14; poistettu: ei mitään", "Z – hinzugefügt: 14; entfernt: keine", "Z：追加 14、除外 なし", "Z – ajoutées : 14 ; supprimées : aucune"],
    "Preview Z = 47–53 · Keeps the x limits. Shared gate off.": ["预览 Z = 47–53 · 保留横轴范围。共享范围未开启。", "Esikatselu Z = 47–53 · X-rajat säilyvät. Yhteinen rajaus pois käytöstä.", "Vorschau Z = 47–53 · x-Grenzen bleiben erhalten. Gemeinsamer Bereich aus.", "プレビュー Z = 47–53 · X の範囲は保持。共通範囲オフ。", "Aperçu Z = 47–53 · Limites en x conservées. Plage partagée désactivée."],
    "⚙ 133Cs +1 · fixed-minus · B = 6.997817054 T": ["⚙ 133Cs +1 · 固定 ν− · B = 6.997817054 T", "⚙ 133Cs +1 · kiinteä ν− · B = 6.997817054 T", "⚙ 133Cs +1 · festes ν− · B = 6.997817054 T", "⚙ 133Cs +1 · ν− 固定 · B = 6.997817054 T", "⚙ 133Cs +1 · ν− fixe · B = 6.997817054 T"],
    "[m] 233.22 keV · isomer · 2.198 d": ["[m] 233.22 keV · 同核异能态 · 2.198 d", "[m] 233.22 keV · isomeeri · 2.198 d", "[m] 233.22 keV · Isomer · 2.198 d", "[m] 233.22 keV · 核異性体 · 2.198 d", "[m] 233.22 keV · isomère · 2.198 d"]
  };
  for (const [english, expected] of Object.entries(cases)) assert.deepEqual(LANGS.map(lang => translate(english, lang)), expected);
});

test("every pattern works in every language and keeps its numbers", () => {
  const examples = [
    "11 chains", "Preview N = 5–9 · Keeps the x limits. ∩ N 20–30 · Z 5–9", "Preview N = 5–9 · Keeps the x limits. Shared gate off.",
    "N: added none; removed 28, 50", "Active gate N any–50 · Z 20–any", "Coordinate outside 0–400", "Expected header axis,closure",
    "Table requires 1–700 rows", "Invalid row 7", "9 coordinate rows calculated under applied policy",
    "9 coordinate rows recalculated. Mass values and physical gate are unchanged.", "Coordinate report not recalculated: Use integer coordinates",
    "Overlays: 2 · N = Z · Magic-number lines. A selected contour may have no evaluated crossing points.", "S₂ₙ = 0: 0 (no confirmed crossing)",
    "rp-path: loading reference points", "r-path: 45 reference points", "Reference paths unavailable: 404", "Shortcut: Shift+D",
    "Total detected ions: invalid value", "180Ta / 180Ta[m] (Eₓ = 77.3 ± 0.4 keV, T½ = stbl )", ". 1–2: Δν = 2.792 Hz. 1/T = 5 Hz (scale).", "; νfit = 808,792.47122 Hz;", "; χ²/dof = 4.0576 (28 dof).", "28 dof", "χ²/dof",
    "Local Δχ² = 1 interval: 808,792.33–808,792.62 Hz. Baseline 252.49 µs; depth 48.835 µs.", "ν+ + ν− = νc. t = 50 µs, 970 samples.", "970 samples",
    "133Xe[m] +1: 132.90616112 u; σ = 2.4 keV. AME2026 + NUBASE2026 excitation; Eₓ = 233.221 ± 0.015 keV", "Mirror laps; Δt, FWHM (ns).", "x (mm); y (mm). t=50 µs; top",
    "⁸⁸Sr 689 nm (narrow)", "RF cycles 24.00/24", "τ = 6.904(26) ns; Γ/2π from 1/τ [derived]; ν = 755 MHz [derived]", "0.0 photons/ion", "0.00 / atom",
    "x horizontal / y vertical in µm; both half-range 140.00", "3D x/y/z, yaw 0.000, pitch 0.524, µm", "xy mm; half-range=3", "3D x,y,z mm; yaw=1, pitch=2, half-range=3",
    "Temperature in mK versus time in ms; mean 12.7541; x/y/z 15.4271/12.9118/9.92327"
  ];
  for (const pattern of PATTERNS) {
    assert.equal(pattern.length, 6, String(pattern[0]));
    const text = examples.find(example => PATTERNS.find(p => p[0].test(example)) === pattern);
    assert.ok(text, `no example for ${pattern[0]}`);
    LANGS.forEach((lang, i) => {
      const out = translate(text, lang);
      if (!pattern[i + 1]) return;
      assert.notEqual(out, text, `${lang}: ${text}`);
      assert.doesNotMatch(out, /\$\d|\{\d\}|undefined|null/, out);
      assert.equal(digits(out), digits(text), out);
      assert.equal(translate(out, lang), out, `translated twice: ${out}`);
    });
  }
});

test("element names are those of the periodic table, and only in the forms of the chart", () => {
  const {elements} = require("../static/data/periodic-table.json");
  assert.equal(elements.length, 118);
  assert.equal(SYMBOLS, elements.map(e => e.sym).join(","));
  for (const lang of ["en", ...LANGS]) assert.equal(ELEMENTS[lang], elements.map(e => e.names[lang]).join(","), lang);
  for (const {z, sym, names} of elements) for (const lang of LANGS) {
    assert.equal(translate(`${z} · ${sym} · ${names.en}`, lang), `${z} · ${sym} · ${names[lang]}`);
    assert.equal(translate(`${z} ${sym} ${names.en} — 7 isotopes`, lang), `${z} ${sym} ${names[lang]} — 7 isotopes`);
    assert.equal(translate(`${names.en} — 7 isotopes`, lang), `${names[lang]} — 7 isotopes`);
    for (const other of [names.en, `${z + 1} · ${sym} · ${names.en}`, `${names.en} — none`, `${z} · ${sym}`]) assert.equal(translate(other, lang), other);
  }
});

test("a stable nuclide in the isomer list", () => {
  const label = word => `180Ta / 180Ta[m] (Eₓ = 77.3 ± 0.4 keV, T½ = ${word})`;
  for (const source of ["stbl ", "stable"]) assert.deepEqual(LANGS.map(lang => translate(label(source), lang)), ["稳定", "stabiili", "stabil", "安定", "stable"].map(label));
  assert.equal(translate("11N / 11N[m] (Eₓ = 740 ± 60 keV, T½ = 690 ys)", "de"), "11N / 11N[m] (Eₓ = 740 ± 60 keV, T½ = 690 ys)");
});

test("step buttons, emoji labels, status lines, sentences, cut labels", () => {
  assert.equal(translate("Increase: Magnetic field B (T)", "de"), "Erhöhen: Magnetfeld B (T)");
  assert.equal(translate("Erhöhen: Magnetic field B (T)", "de"), "Erhöhen: Magnetfeld B (T)");
  assert.equal(translate("Decrease: Total νc turns", "fr"), "Diminuer : Nombre total de tours νc");
  assert.equal(translate("Decrease: q", "fr"), "Diminuer : q");
  assert.equal(translate("🎬 2D/3D Trajectory Cinema", "ja"), "🎬 2D/3D 軌道アニメーション");
  assert.equal(translate("Fit: unconstrained fit.", "fi"), "Sovitus: sovitus ei määräydy.");
  assert.equal(translate("Event σφ = 3.438°; Centroid σφ = 0.344°. Small-angle approximation", "fr"), "σφ d’événement = 3.438° ; σφ du centroïde = 0.344°. Approximation des petits angles");
  assert.equal(translate("V is the zero-to-peak RF voltage; U is the DC voltage. This collisionless transverse model illustrates finite-time transmission. Axial transport, buffer gas, space charge and fringe fields are omitted.", "fr"),
    "V est la tension RF zéro-crête ; U est la tension continue. Ce modèle transverse sans collisions illustre la transmission en temps fini. Le transport axial, le gaz tampon, la charge d’espace et les champs de bord sont omis.");
  const cut = translate("Phase-imaging: after the accumulation time t_acc the cyclotron phase of each ion is…", "fi");
  assert.match(cut, /^Vaihekuvaus: .+…$/);
  assert.ok(cut.length <= 90);
  assert.equal(translate("first line\nMagnetic field B (T)", "de"), "first line\nMagnetfeld B (T)");
});

test("unknown text, names, other languages and white space stay", () => {
  for (const lang of LANGS) for (const text of ["", " ", "x", "viridis", "navy-rust", "Shift+D", "closure_Z", "HFB-17 (Skyrme)", "Lead", "Tin", "Iron", "An unknown sentence. With two parts; and more · 12", "toString", "constructor", "ν₊ + ν₋ = νc"])
    assert.equal(translate(text, lang), text);
  for (const lang of ["en", "en-GB", "sv", "", undefined, null]) assert.equal(translate("Shared gate", lang), "Shared gate");
  assert.equal(translate("  Shared\n   gate \n", "zh-Hans"), "  当前共享范围 \n");
  assert.equal(translate("Shared gate", "zh-CN"), translate("Shared gate", "zh"));
  assert.equal(translate("Shared gate", "de-DE"), "Gemeinsamer Bereich");
});

test("does nothing on an English page", () => {
  let watched = false;
  const win = {MutationObserver: class { observe() { watched = true; } takeRecords() {} }, addEventListener() {}, document: {readyState: "complete", documentElement: {lang: "en"}, addEventListener() {}, get body() { throw new Error("page read"); }}};
  require("../static/js/page-words.js").start(win);
  assert.equal(watched, false);
});
