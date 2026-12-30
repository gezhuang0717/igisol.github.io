/* Periodic-table panel: pure logic (no DOM) so Node tests can check it.
 * Data: static/data/periodic-table.json (built by tools/make_periodic_table.py).
 * Origin classes are qualitative sets after Johnson (OSU); no percentages are implied.
 * Ionisation energy and electron affinity are stored in eV; kJ/mol = eV x meta.units.ev_to_kj_mol.
 */
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ZGPeriodicTable = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  'use strict';
  const RAMP = ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725']; // colour-blind-safe, perceptually even
  const NUMERIC = ['z', 'mass', 'chi', 'radius', 'ie', 'ea', 'mp', 'bp', 'density', 'year'];
  const DECIMAL_COMMA = new Set(['fi', 'de', 'fr']);
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  function createModel(data) {
    if (!data || !Array.isArray(data.elements) || data.elements.length !== 118) throw new TypeError('Periodic-table data must hold 118 elements.');
    const bySym = {}, byZ = {};
    for (const e of data.elements) { bySym[e.sym] = e; byZ[e.z] = e; }
    return {data, elements: data.elements, bySym, byZ, i18n: data.i18n, evToKj: data.meta.units.ev_to_kj_mol, langs: data.i18n.languages};
  }
  // Group 1-18 for the main body (rows 1-7); lanthanides/actinides (rows 9-10) have no group number.
  const groupOf = e => (e.row <= 7 ? e.col : null);
  const periodOf = e => (e.row === 9 ? 6 : e.row === 10 ? 7 : e.row);

  const pick = (table, lang, key) => (table[lang] && table[lang][key]) || table.en[key];
  const label = (m, lang, key) => pick(m.i18n.properties.label, lang, key);
  const definition = (m, lang, key) => pick(m.i18n.properties.definition, lang, key);
  const groupLabel = (m, lang, block) => pick(m.i18n.groups.label, lang, block);
  const stateLabel = (m, lang, state) => pick(m.i18n.states.label, lang, state);
  const originLabel = (m, lang, code) => pick(m.i18n.origins.label, lang, code);
  const originDesc = (m, lang, code) => pick(m.i18n.origins.desc, lang, code);
  const displayName = (e, lang) => e.names[lang] || e.names.en;

  // Unit of a property for display; ie/ea can be shown in eV or kJ/mol.
  function unitFor(m, key, unit) {
    if (key === 'ie' || key === 'ea') return unit === 'kJ/mol' ? 'kJ/mol' : 'eV';
    return m.i18n.properties.unit[key] || '';
  }
  // Numeric value of a property (null when missing or non-numeric such as year "Ancient").
  function value(m, e, key, unit) {
    let v = key === 'z' ? e.z : e[key];
    if (typeof v !== 'number' || !Number.isFinite(v)) return null;
    if ((key === 'ie' || key === 'ea') && unit === 'kJ/mol') v *= m.evToKj;
    return v;
  }
  function formatNumber(v, lang, digits = 5) {
    if (v === null || v === undefined || !Number.isFinite(v)) return '—';
    let s = String(Number.parseFloat(Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(digits - 1) : v.toPrecision(digits)));
    if (DECIMAL_COMMA.has(lang)) s = s.replace('.', ',');
    return s;
  }
  // Text shown for any property of an element, localised.
  function formatValue(m, e, key, lang, unit) {
    if (key === 'block') return groupLabel(m, lang, e.block);
    if (key === 'state') return stateLabel(m, lang, e.state);
    if (key === 'origin') return e.origin.map(c => originLabel(m, lang, c)).join(' + ');
    if (key === 'iso') return e.iso.length ? e.iso.map(i => `${i.a}${e.sym} ${formatNumber(i.pct, lang, 4)} %`).join(', ') : '—';
    if (key === 'country') return countryText(m, e, lang, true);
    if (key === 'config' || key === 'ox') return e[key] === null || e[key] === undefined || e[key] === '' ? '—' : String(e[key]);
    if (key === 'year') return typeof e.year === 'number' ? String(e.year) : (e.year ? (lang === 'zh' ? '古代' : lang === 'fi' ? 'Muinaisaika' : lang === 'de' ? 'Altertum' : lang === 'ja' ? '古代' : lang === 'fr' ? 'Antiquité' : 'Ancient') : '—');
    if (key === 'z') return String(e.z);
    const v = value(m, e, key, unit), u = unitFor(m, key, unit);
    return v === null ? '—' : `${formatNumber(v, lang, key === 'mass' ? 6 : 5)}${u ? ' ' + u : ''}`;
  }

  // ---- colours -------------------------------------------------------------------------------
  const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgb2hex = c => '#' + c.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((x, i) => x + (B[i] - x) * t)); }
  function rampColor(t, ramp = RAMP) {
    const x = Math.max(0, Math.min(1, t)) * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(x));
    return mix(ramp[i], ramp[i + 1], x - i);
  }
  function textColor(bg) { // WCAG relative luminance: dark text on light fills, white on dark fills
    const [r, g, b] = hex2rgb(bg).map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#111111' : '#ffffff';
  }
  // One colour for a single source; hard-stop diagonal stripes for several sources.
  function originGradient(codes, colors) {
    if (codes.length === 1) return colors[codes[0]];
    const n = codes.length, stops = codes.map((c, i) => `${colors[c]} ${(100 * i / n).toFixed(2)}% ${(100 * (i + 1) / n).toFixed(2)}%`);
    return `linear-gradient(135deg, ${stops.join(', ')})`;
  }
  // Heat-map scale over all elements for one numeric property (optionally logarithmic).
  function heatScale(m, key, unit, log, ramp = RAMP) {
    const vals = m.elements.map(e => value(m, e, key, unit)).filter(v => v !== null);
    if (!vals.length) return {min: 0, max: 1, log: false, color: () => null};
    const useLog = !!log && vals.every(v => v > 0), f = v => (useLog ? Math.log10(v) : v);
    const lo = Math.min(...vals), hi = Math.max(...vals), a = f(lo), b = f(hi);
    return {ramp, min: lo, max: hi, log: useLog, color: v => (v === null || v === undefined ? null : rampColor(b === a ? 0.5 : (f(v) - a) / (b - a), ramp))};
  }
  // Fill for one element cell. scheme: block | origin | state | heat.
  function cellStyle(m, e, scheme, opts = {}) {
    let bg, solid, fills;
    if (scheme === 'origin') {
      bg = originGradient(e.origin, m.i18n.origins.color); solid = m.i18n.origins.color[e.origin[0]]; fills = e.origin.map(c => m.i18n.origins.color[c]);
    } else if (scheme === 'state') { solid = bg = m.i18n.states.color[e.state]; fills = [bg];
    } else if (scheme === 'heat') {
      const scale = opts.scale || heatScale(m, opts.key || 'mass', opts.unit, opts.log), c = scale.color(value(m, e, opts.key || 'mass', opts.unit));
      solid = bg = c || '#e5e7eb'; fills = [bg];
    } else if (scheme === 'country') {
      fills = e.cc.map(c => m.i18n.countries.color[c]); bg = originGradient(e.cc, m.i18n.countries.color); solid = fills[0];
    } else { solid = bg = m.i18n.groups.color[e.block]; fills = [bg]; }
    const missing = scheme === 'heat' && bg === '#e5e7eb';
    // multi-source origin cells carry their own stripes; keep text legible with a light chip behind it
    const striped = (scheme === 'origin' && e.origin.length > 1) || (scheme === 'country' && e.cc.length > 1);
    const dim = opts.highlight ? !opts.highlight.has(e.sym) : false;
    return {background: bg, fills, color: striped ? '#111111' : textColor(solid), striped, missing, dim};
  }
  const legendCounts = m => Object.fromEntries(m.i18n.origins.order.map(c => [c, m.elements.filter(e => e.origin.includes(c)).length]));

  // ---- search ----------------------------------------------------------------------------------
  // Symbol, atomic number or name in any language; diacritics and case ignored; best matches first.
  // Element lookup only. The chart resolves state availability for its own edition.
  function searchIsotope(m, query) {
    const raw = String(query || '').normalize('NFKC').trim().replace(/\s/g, '');
    const tail = raw.match(/\[([gmnpqrxij]|\d+)\]$/);
    const text = tail ? raw.slice(0, tail.index) : raw;
    if (!/^(?:\d{1,3}m?\d?[A-Za-z]{1,3}|[A-Za-z]{1,2}[-‐‑–−]?\d{1,3}m?)$/.test(text)) return null;
    const plain = text.match(/^(\d{1,3})([A-Za-z]{1,2})$/);
    const exact = plain && m.elements.find(e => e.sym.toLowerCase() === plain[2].toLowerCase());
    const parsed = exact ? {element:exact, a:Number(plain[1]), state:''} : parseNuclide(m, text.replace(/[‐‑–−]/g, '-'));
    if (!parsed || !parsed.a || parsed.a < parsed.element.z || (tail && parsed.state)) return null;
    return {symbol:parsed.element.sym, name:String(parsed.a)+parsed.element.sym, state:tail ? tail[1] : parsed.state};
  }
  function search(m, query) {
    const isotope = searchIsotope(m, query);
    if (isotope) return [isotope.symbol];
    const q = fold(String(query || '').trim());
    if (!q) return [];
    const scored = [];
    for (const e of m.elements) {
      let best = 99;
      const names = Object.values(e.names).map(fold);
      if (fold(e.sym) === q) best = 0;
      else if (String(e.z) === q) best = 1;
      else if (names.includes(q)) best = 2;
      else if (names.some(n => n.startsWith(q)) || fold(e.sym).startsWith(q)) best = 3;
      else if (q.length >= 2 && names.some(n => n.includes(q))) best = 4;
      if (best < 99) scored.push([best, e.z, e.sym]);
    }
    return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  }

  // ---- trends ----------------------------------------------------------------------------------
  // kind: group (1-18), period (1-7, includes the f-block) or z (all elements). Missing values stay null.
  function trend(m, kind, index, key, unit) {
    const members = m.elements.filter(e => kind === 'group' ? groupOf(e) === index : kind === 'period' ? periodOf(e) === index : true)
      .sort((a, b) => a.z - b.z);
    return members.map((e, i) => ({i, z: e.z, sym: e.sym, block: e.block, y: value(m, e, key, unit)}));
  }
  // "Nice" axis ticks (1-2-5 sequence) covering [lo, hi].
  function niceTicks(lo, hi, count = 6) {
    if (!(hi > lo)) return [lo];
    const raw = (hi - lo) / Math.max(1, count - 1), mag = 10 ** Math.floor(Math.log10(raw)), r = raw / mag;
    const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag, ticks = [];
    for (let t = Math.ceil(lo / step - 1e-9) * step; t <= hi + step * 1e-9; t += step) ticks.push(Number(t.toPrecision(12)));
    return ticks;
  }

  // ---- games -----------------------------------------------------------------------------------
  function makeRng(seed) { // mulberry32: small, seedable, good enough for quizzes
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const randInt = (rng, n) => Math.floor(rng() * n);
  function shuffle(rng, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = randInt(rng, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const SCORE = Object.freeze({right: 10, wrong: -5});

  // Find the named element: +10 right, -5 wrong; optional countdown in seconds.
  function createFindGame(m, {rng = Math.random, seconds = 0} = {}) {
    const g = {score: 0, rounds: 0, wrong: 0, timeLeft: seconds > 0 ? seconds : null, finished: false, target: null, last: null};
    const next = () => { let e; do { e = m.elements[randInt(rng, 118)]; } while (e.sym === g.target); g.target = e.sym; };
    g.guess = sym => {
      if (g.finished) return {ignored: true};
      const ok = sym === g.target; g.score += ok ? SCORE.right : SCORE.wrong; if (ok) { g.rounds++; g.last = sym; next(); } else g.wrong++;
      return {correct: ok, score: g.score};
    };
    g.tick = (dt = 1) => { if (g.timeLeft !== null && !g.finished) { g.timeLeft = Math.max(0, g.timeLeft - dt); if (g.timeLeft === 0) g.finished = true; } return g.timeLeft; };
    next();
    return g;
  }

  // Origin highlight game. select: click every element made (also) by the target class; which: pick a class for an element.
  function createOriginGame(m, {rng = Math.random, mode = 'select', target = null} = {}) {
    const order = m.i18n.origins.order, g = {mode, score: 0, rounds: 0, finished: false, target: null, members: new Set(), found: new Set(), wrongClicks: new Set(), question: null};
    function newSelect(code) {
      g.target = code || order[randInt(rng, order.length)];
      g.members = new Set(m.elements.filter(e => e.origin.includes(g.target)).map(e => e.sym)); g.found = new Set(); g.wrongClicks = new Set(); g.finished = false;
    }
    function newQuestion() {
      const e = m.elements[randInt(rng, 118)], right = e.origin[randInt(rng, e.origin.length)];
      const others = shuffle(rng, order.filter(c => !e.origin.includes(c))).slice(0, 3);
      g.question = {sym: e.sym, options: shuffle(rng, [right, ...others])};
    }
    g.click = sym => { // select mode
      if (g.mode !== 'select' || g.finished) return {ignored: true};
      if (g.members.has(sym)) {
        if (g.found.has(sym)) return {ignored: true};
        g.found.add(sym); g.score += SCORE.right; if (g.found.size === g.members.size) { g.finished = true; g.rounds++; }
        return {correct: true, remaining: g.members.size - g.found.size, done: g.finished};
      }
      if (!g.wrongClicks.has(sym)) { g.wrongClicks.add(sym); g.score += SCORE.wrong; }
      return {correct: false, remaining: g.members.size - g.found.size, done: false};
    };
    g.answer = code => { // which mode
      if (g.mode !== 'which') return {ignored: true};
      const ok = m.bySym[g.question.sym].origin.includes(code); g.score += ok ? SCORE.right : SCORE.wrong; g.rounds++;
      const was = g.question.sym; newQuestion(); return {correct: ok, element: was, score: g.score};
    };
    g.restart = code => { g.mode === 'select' ? newSelect(code) : newQuestion(); };
    if (mode === 'select') newSelect(target); else newQuestion();
    return g;
  }



  // ---- discovery country (flags) and extra cell contents ----------------------------------------------
  const countryLabel = (m, lang, code) => pick(m.i18n.countries.label, lang, code);
  // Flags (and, with withName, the localised country names) of the discovery country; "XX" = known since antiquity.
  const countryText = (m, e, lang, withName) => { const flags = e.cc.map(c => m.i18n.countries.flag[c]).join(''); return withName ? `${flags} ${e.cc.map(c => countryLabel(m, lang, c)).join(' / ')}` : flags; };
  const countryCounts = m => Object.fromEntries(m.i18n.countries.order.map(c => [c, m.elements.filter(e => e.cc.includes(c)).length]));
  // Non-numeric things that can be shown inside a cell (besides every numeric property).
  const CELL_EXTRAS = ['country', 'state', 'ox', 'config', 'group', 'period', 'iso_n', 'origin_n'];
  const STATE_LETTER = {Solid: 's', Liquid: 'l', Gas: 'g'};
  // Short text of any cell key for a cell: numbers with 4 digits, flags, s/l/g, main oxidation states, valence configuration, ...
  function cellText(m, e, key, lang, unit) {
    if (NUMERIC.includes(key)) { const v = value(m, e, key, unit); return v === null ? '–' : (key === 'z' || key === 'year') ? String(v) : formatNumber(v, lang, key === 'mass' ? 5 : 4); }
    if (key === 'country') return countryText(m, e, lang, false);
    if (key === 'state') return STATE_LETTER[e.state] || '';
    if (key === 'ox') return e.ox ? e.ox.split(',').slice(0, 2).map(x => x.trim()).join(' ') : '–';
    if (key === 'config') return e.config ? String(e.config).replace(/\([^)]*\)/g, '').replace(/^\[[A-Za-z]+\]/, '').trim() || e.config : '–';
    if (key === 'group') return groupOf(e) === null ? '–' : String(groupOf(e));
    if (key === 'period') return String(periodOf(e));
    if (key === 'iso_n') return String(e.iso.length);
    if (key === 'origin_n') return String(e.origin.length);
    return '';
  }
  // Largest font (px) at most maxFactor x cell that lets the text fit into 94 % of the cell width (average glyph width 0.52 em).
  function fitFont(text, cell, maxFactor = 0.19, minPx = 5) {
    const n = Math.max(1, Array.from(String(text)).length);
    return Math.max(minPx, Math.min(cell * maxFactor, cell * 0.94 / (0.52 * n)));
  }


  // ---- cell layout: positions and font sizes of Z, symbol, name and value so that nothing overlaps -----------------
  // Used by the table on the page, the PNG/SVG export and (same numbers) the desktop version of this table. Sizes are in pixels for a cell of edge c.
  const CELL_TEXT = Object.freeze({lineHeight: 1.18, symbolEm: 0.72, nameEm: 0.6, digitEm: 0.6, valueEm: 0.6, flagEm: 1.3, wideEm: 1.02, inset: 0.1, insetX: 0.03});
  // Widths in em of the bold symbol letters (measured in a common system sans font, rounded up by about 4 %); other characters use symbolEm.
  const SYMBOL_EM = {A: .72, B: .67, C: .74, D: .73, E: .59, F: .57, G: .76, H: .76, I: .27, J: .58, K: .68, L: .56, M: .89, N: .74, O: .78, P: .65, Q: .78, R: .67, S: .66, T: .62, U: .74, V: .71, W: 1.01, X: .72, Y: .70, Z: .66,
    a: .57, b: .62, c: .56, d: .62, e: .58, f: .37, g: .61, h: .60, i: .25, j: .25, k: .56, l: .25, m: .89, n: .60, o: .59, p: .61, q: .61, r: .37, s: .53, t: .37, u: .60, v: .55, w: .82, x: .55, y: .56, z: .53};
  const WIDE = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/; // Chinese, Japanese, Korean and full-width characters are about one em wide
  const symbolWidth = sym => Array.from(sym).reduce((s, ch) => s + (SYMBOL_EM[ch] || CELL_TEXT.symbolEm), 0);
  const textWidth = (text, em) => Array.from(text).reduce((s, ch) => s + (WIDE.test(ch) ? CELL_TEXT.wideEm : em), 0);
  // The glyphs fill about 80 % of the line height (leading) and almost all of the width: overlap tests use this inner box.
  const visualBox = r => ({x: r.x + r.w * CELL_TEXT.insetX, y: r.y + r.h * CELL_TEXT.inset, w: r.w * (1 - 2 * CELL_TEXT.insetX), h: r.h * (1 - 2 * CELL_TEXT.inset)});
  function cellLayout(c, o = {}) {
    const s = Math.max(0.3, Math.min(3, o.textScale || 1)), K = CELL_TEXT, symW = symbolWidth(String(o.sym || 'X')), zLen = Math.max(1, String(o.z || 0).length);
    const name = o.name || '', value = o.value || '', nameW = textWidth(name, K.nameEm), valLen = Array.from(value).length;
    const valueEmWidth = o.flag ? Math.max(1, valLen / 2) * K.flagEm : textWidth(value, K.valueEm), more = !!(name || value);
    const base = {
      sym: Math.min(c * (more ? 0.34 : 0.40) * s, c * 0.90 / symW), z: Math.min(c * 0.20 * s, c * 0.26),
      name: name ? Math.min(c * (/^\p{Script=Han}$/u.test(name) ? 0.32 : 0.17) * s, c * 0.94 / nameW) : 0, val: value ? Math.min(c * (o.flag ? 0.30 : 0.18) * s, c * 0.94 / valueEmWidth) : 0};
    // A table uses shared line centres. Long labels shrink within their own
    // slot without displacing the atomic number or the neighbouring lines.
    if (o.uniform) {
      const weights = [0.20, more || o.reserveValue ? 0.34 : 0.4, name ? (o.cjk ? 0.32 : 0.17) : 0, o.reserveValue || value ? (o.flag ? 0.30 : 0.18) : 0];
      const sum = weights.reduce((a,b)=>a+b,0);
      const unit = Math.min(s, 0.94 / (K.lineHeight * sum)) * c;
      let y = (c - sum * unit * K.lineHeight) / 2;
      function line(i, limit, em) {
        const height = weights[i] * unit * K.lineHeight, cy = y + height/2;
        y += height;
        const px = Math.min(weights[i] * unit, limit);
        if (!px || (i > 1 && px < 4)) return null;
        const w = Math.min(c*.94,em*px), h = px*K.lineHeight;
        return {cx:c/2,cy,x:(c-w)/2,y:cy-h/2,w,h,px};
      }
      return {mode:'row',shrink:unit/(s*c),z:line(0,base.z,zLen*K.digitEm),sym:line(1,base.sym,symW),
        name:line(2,base.name,nameW),val:line(3,base.val,valueEmWidth)};
    }
    const intersect = (p, q) => { const a = visualBox(p), b = visualBox(q); return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; };
    function place(mode, f) { // f: common shrink factor
      const px = {sym: base.sym * f, z: base.z * f, name: base.name * f, val: base.val * f}, h = {z: px.z * K.lineHeight, sym: px.sym * K.lineHeight, name: px.name * K.lineHeight, val: px.val * K.lineHeight};
      const total = (mode === 'row' ? h.z : 0) + h.sym + h.name + h.val;
      let y = (c - total) / 2;
      const out = {mode, total, px, rects: {}, centres: {}};
      if (mode === 'row') { out.rects.z = {x: (c - zLen * K.digitEm * px.z) / 2, y, w: zLen * K.digitEm * px.z, h: h.z}; y += h.z; } else out.rects.z = {x: 0.06 * c, y: 0.04 * c, w: zLen * K.digitEm * px.z, h: h.z};
      out.rects.sym = {x: (c - symW * px.sym) / 2, y, w: symW * px.sym, h: h.sym}; y += h.sym;
      if (name) { const w = Math.min(c * 0.94, nameW * px.name); out.rects.name = {x: (c - w) / 2, y, w, h: h.name}; y += h.name; }
      if (value) { const w = Math.min(c * 0.94, valueEmWidth * px.val); out.rects.val = {x: (c - w) / 2, y, w, h: h.val}; }
      return out;
    }
    let f = 1, lay = place('corner', 1);
    const gap = 0.03 * c; // clearance between the atomic number and the texts next to it (glyph edges are not exact)
    const clash = l => ['sym', 'name', 'val'].some(k => l.rects[k] && intersect({...l.rects.z, w: l.rects.z.w + gap}, l.rects[k]));
    if (clash(lay)) lay = place('row', 1);
    if (lay.total > c * 0.94) { f = (c * 0.94) / lay.total; lay = place(lay.mode, f); if (lay.mode === 'corner' && clash(lay)) lay = place('row', f); }
    const R = lay.rects, put = (key, px) => (R[key] ? {x: R[key].x, y: R[key].y, w: R[key].w, h: R[key].h, cx: R[key].x + R[key].w / 2, cy: R[key].y + R[key].h / 2, px} : null);
    const hide = (item, px) => (item && px >= 4 ? item : null); // too small to read: not drawn
    return {mode: lay.mode, shrink: f, z: put('z', lay.px.z), sym: put('sym', lay.px.sym), name: hide(put('name', lay.px.name), lay.px.name), val: hide(put('val', lay.px.val), lay.px.val)};
  }


  // ---- legend and descriptions for saved images; comment rows for CSV ---------------------------------------
  // Legend of a colour scheme as data: chips [{key, label, fills, count}] or, for the heat map, a bar {lo, hi, unit, log, ramp}.
  function legendItems(m, scheme, lang, o = {}) {
    if (scheme === 'heat') {
      const key = o.heatKey || 'mass', sc = o.scale || heatScale(m, key, o.unit, o.log);
      return {chips: [], bar: {lo: sc.min, hi: sc.max, unit: unitFor(m, key, o.unit), log: sc.log, ramp: (sc.ramp || RAMP).slice(), key}};
    }
    if (scheme === 'origin') { const n = legendCounts(m); return {chips: m.i18n.origins.order.map(c => ({key: c, label: originLabel(m, lang, c), fills: [m.i18n.origins.color[c]], count: n[c]})), bar: null}; }
    if (scheme === 'country') { const n = countryCounts(m); return {chips: m.i18n.countries.order.map(c => ({key: c, label: `${m.i18n.countries.flag[c]} ${countryLabel(m, lang, c)}`, fills: [m.i18n.countries.color[c]], count: n[c]})), bar: null}; }
    if (scheme === 'state') return {chips: m.i18n.states.order.map(c => ({key: c, label: stateLabel(m, lang, c), fills: [m.i18n.states.color[c]], count: m.elements.filter(e => e.state === c).length})), bar: null};
    return {chips: m.i18n.groups.order.map(b => ({key: b, label: groupLabel(m, lang, b), fills: [m.i18n.groups.color[b]], count: m.elements.filter(e => e.block === b).length})), bar: null};
  }
  // Greedy line wrap of legend chips: measure(text) gives the text width in px; a chip = dot + gap + text (+ count) + padding.
  function layoutChips(chips, maxWidth, font, measure, gap = 10) {
    const dot = font * 0.9, pad = font * 0.5, rowH = font * 1.7, rows = [];
    let x = 0, y = 0;
    for (const chip of chips) {
      const text = chip.count === undefined ? chip.label : `${chip.label}  ${chip.count}`, w = dot + pad * 0.6 + measure(text) + pad;
      if (x > 0 && x + w > maxWidth) { x = 0; y += rowH; }
      rows.push({x, y, w, h: rowH, dot, chip, text}); x += w + gap;
    }
    return {items: rows, height: chips.length ? y + rowH : 0, rowH};
  }
  // Greedy wrap of a paragraph into lines no wider than maxWidth.
  function wrapText(text, maxWidth, measure) {
    const words = String(text).split(/\s+/).filter(Boolean), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (line && measure(t) > maxWidth) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines;
  }
  // Description rows (starting with "#") for a CSV file: language, units and the definition of every listed property.
  function csvComments(m, lang, keys, extra = []) {
    const rows = ['# Periodic table data (language: ' + lang + ')', ...extra.map(x => '# ' + x)];
    for (const k of keys) { const unit = m.i18n.properties.unit[k]; rows.push(`# ${label(m, lang, k)}${unit ? ' [' + (k === 'ie' || k === 'ea' ? 'eV; kJ/mol = eV x ' + m.evToKj.toFixed(4) : unit) + ']' : ''}: ${definition(m, lang, k)}`); }
    rows.push('# Sources: ' + m.data.meta.sources.map(x => x.text).join(' | '));
    return rows;
  }

  // ---- discovery timeline, comparison, export geometry and CSV -----------------------------------
  // Elements known by a year; elements without a numeric year ("Ancient") are always known.
  // Years shown by Play and by the timeline video: from, from+step, ... and always the final year.
  function timelineYears(from = 1650, to = 2020, step = 3) { const out = []; for (let y = from; y < to; y += step) out.push(y); out.push(to); return out; }
  const knownBy = (m, year) => new Set(m.elements.filter(e => typeof e.year !== 'number' || e.year <= year).map(e => e.sym));
  // Both elements' values for every numeric property with the difference (b - a); null when either is missing.
  function compareRows(m, a, b, unit) {
    const A = m.bySym[a], B = m.bySym[b];
    return NUMERIC.map(key => { const va = value(m, A, key, unit), vb = value(m, B, key, unit); return {key, a: va, b: vb, diff: va === null || vb === null ? null : vb - va}; });
  }
  // Rule of thumb for the bond type from the electronegativity difference (Pauling).
  const bondClass = delta => (delta === null || delta === undefined ? null : delta < 0.4 ? 'nonpolar' : delta <= 1.7 ? 'polar' : 'ionic');
  // Painted-table geometry in units of the cell edge; identical to the desktop version of this table (periodic_table_view.py).
  const LAYOUT = Object.freeze({axisW: 0.8, axisH: 0.7, gap: 0.04, fOffset: 0.5, pitchesV: 9.5});
  const rowOffset = row => (row <= 7 ? row - 1 : 7 + LAYOUT.fOffset + (row - 9));
  function tableLayout(m, cell) {
    const pitch = cell * (1 + LAYOUT.gap), left = LAYOUT.axisW * cell, top = LAYOUT.axisH * cell, rects = {};
    for (const e of m.elements) rects[e.sym] = {x: left + (e.col - 1) * pitch, y: top + rowOffset(e.row) * pitch, w: cell, h: cell};
    return {cell, pitch, left, top, rects, width: left + 18 * pitch - cell * LAYOUT.gap, height: top + LAYOUT.pitchesV * pitch - cell * LAYOUT.gap};
  }
  const CSV_HEADER = ['Z', 'symbol', 'name', 'name_en', 'block', 'state', 'mass_u', 'configuration', 'oxidation_states', 'electronegativity', 'radius_pm',
    'ionization_energy_eV', 'ionization_energy_kJ_mol', 'electron_affinity_eV', 'electron_affinity_kJ_mol', 'melting_point_K', 'boiling_point_K',
    'density_g_cm3', 'year', 'country', 'origin_codes', 'origin_labels', 'trace_only', 'stable_isotopes'];
  // Rows of the data export (header + 118 elements): names in the chosen language, energies in eV and kJ/mol.
  // Colour class (label in the language) and fill colours (hex, ';'-separated) of one element in a colour scheme.
  function colourInfo(m, e, scheme, lang, o = {}) {
    const st = cellStyle(m, e, scheme, o);
    const cls = scheme === 'origin' ? e.origin.map(c => originLabel(m, lang, c)).join(' + ') : scheme === 'country' ? e.cc.map(c => countryLabel(m, lang, c)).join(' + ')
      : scheme === 'state' ? stateLabel(m, lang, e.state) : scheme === 'heat' ? (st.missing ? '' : formatValue(m, e, o.key || 'mass', lang, o.unit)) : groupLabel(m, lang, e.block);
    return [cls, st.fills.join(';')];
  }
  // o.nameLang: language of the 'name' column (default: lang); o.colour: {scheme, key, unit, scale} adds the columns colour_scheme / colour_class / colour_hex.
  function csvRows(m, lang, o = {}) {
    const n = (e, key, unit) => { const v = value(m, e, key, unit); return v === null ? '' : String(v); };
    const rows = [CSV_HEADER.concat(o.colour ? ['colour_scheme', 'colour_class', 'colour_hex'] : [])]; // column 'name' is in the chosen language, 'name_en' always English
    for (const e of m.elements) rows.push([e.z, e.sym, displayName(e, o.nameLang || lang), e.names.en, e.block, e.state, n(e, 'mass'), e.config || '', e.ox || '', n(e, 'chi'), n(e, 'radius'),
      n(e, 'ie', 'eV'), n(e, 'ie', 'kJ/mol'), n(e, 'ea', 'eV'), n(e, 'ea', 'kJ/mol'), n(e, 'mp'), n(e, 'bp'), n(e, 'density'), e.year, e.country || '',
      e.origin.join(''), e.origin.map(c => originLabel(m, lang, c)).join('; '), e.trace ? 'yes' : 'no', e.iso.map(i => `${i.a}${e.sym} ${i.pct}%`).join('; '), ...(o.colour ? [o.colour.scheme, ...colourInfo(m, e, o.colour.scheme, lang, o.colour)] : [])].map(String));
    return rows;
  }
  // RFC 4180 quoting; lines end with CRLF.
  const toCsv = (rows, comments = []) => [...comments, ...rows.map(r => r.map(c => (/[",\r\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c)).join(','))].join('\r\n') + '\r\n';


  // ---- property-vs-property scatter, keyboard navigation, sortable data table -------------------------
  // Points with both values present (for "x property vs y property" plots).
  const scatter = (m, xKey, yKey, xUnit, yUnit) => m.elements.map(e => ({z: e.z, sym: e.sym, block: e.block, x: value(m, e, xKey, xUnit), y: value(m, e, yKey, yUnit)})).filter(p => p.x !== null && p.y !== null);
  // Element reached by pressing an arrow key on the painted table (dr: +1 down, dc: +1 right); null at the edge.
  function neighbor(m, sym, dr, dc) {
    const e = m.bySym[sym], x0 = e.col, y0 = rowOffset(e.row);
    const cand = m.elements.filter(o => o.sym !== sym).map(o => ({o, dx: o.col - x0, dy: rowOffset(o.row) - y0}))
      .filter(c => (dc ? c.dx * dc > 0 : c.dy * dr > 0));
    if (!cand.length) return null;
    const aligned = cand.filter(c => (dc ? Math.abs(c.dy) < 0.6 : Math.abs(c.dx) < 0.6));
    const pool = aligned.length ? aligned : cand, along = c => (dc ? Math.abs(c.dx) : Math.abs(c.dy)), across = c => (dc ? Math.abs(c.dy) : Math.abs(c.dx));
    pool.sort((a, b) => (aligned.length ? along(a) - along(b) || across(a) - across(b) : across(a) * 3 + along(a) - (across(b) * 3 + along(b))));
    return pool[0].o.sym;
  }
  // Rows of the sortable data table: one cell per column key (numbers stay numbers so that sorting is numeric).
  const DATA_COLUMNS = ['z', 'sym', 'name', 'block', 'state', 'mass', 'chi', 'radius', 'ie', 'ea', 'mp', 'bp', 'density', 'year', 'country', 'origin'];
  function dataRows(m, lang, unit) {
    return m.elements.map(e => ({
      z: e.z, sym: e.sym, name: displayName(e, lang), block: groupLabel(m, lang, e.block), state: stateLabel(m, lang, e.state), mass: e.mass, chi: e.chi, radius: e.radius,
      ie: value(m, e, 'ie', unit), ea: value(m, e, 'ea', unit), mp: e.mp, bp: e.bp, density: e.density, year: typeof e.year === 'number' ? e.year : null,
      country: countryText(m, e, lang, true), origin: e.origin.map(c => originLabel(m, lang, c)).join(' + ')}));
  }
  // Sort rows by a column; missing values (null / '') always come last, numbers numerically, text with locale rules.
  function sortRows(rows, key, ascending, lang) {
    const missing = v => v === null || v === undefined || v === '', dir = ascending ? 1 : -1;
    return rows.slice().sort((a, b) => {
      if (missing(a[key]) || missing(b[key])) return missing(a[key]) && missing(b[key]) ? a.z - b.z : missing(a[key]) ? 1 : -1;
      const c = typeof a[key] === 'number' && typeof b[key] === 'number' ? a[key] - b[key] : String(a[key]).localeCompare(String(b[key]), lang);
      return c * dir || a.z - b.z;
    });
  }


  // ---- electron configuration: subshells and orbital boxes (Aufbau notation, Pauli + Hund filling) ---------
  const L_LETTERS = ['s', 'p', 'd', 'f'];
  // Subshells [{n, l, letter, e}] of an element from its configuration string; noble-gas cores like [Ar] are expanded recursively;
  // remarks such as "(calculated)" are ignored; the result is ordered by n + l, then n (Madelung order).
  function subshells(m, sym, depth = 0) {
    const cfg = String(m.bySym[sym].config || '').replace(/\([^)]*\)/g, ''), out = [], re = /\[([A-Z][a-z]?)\]|(\d)([spdf])(\d+)/g;
    let hit; if (depth > 6) throw new RangeError('configuration loop at ' + sym);
    while ((hit = re.exec(cfg))) {
      if (hit[1]) out.push(...subshells(m, hit[1], depth + 1));
      else out.push({n: Number(hit[2]), l: L_LETTERS.indexOf(hit[3]), letter: hit[3], e: Number(hit[4])});
    }
    return out.sort((a, b) => a.n + a.l - (b.n + b.l) || a.n - b.n);
  }
  // Orbitals of one subshell with their electrons: [{up, down}], singly occupied first (Hund), then paired.
  function orbitalFill(l, e) {
    const k = 2 * l + 1, boxes = Array.from({length: k}, () => ({up: false, down: false}));
    if (e > 2 * k || e < 0) throw new RangeError('too many electrons for a subshell');
    for (let i = 0; i < Math.min(e, k); i++) boxes[i].up = true;
    for (let i = 0; i < e - k; i++) boxes[i].down = true;
    return boxes;
  }
  const electronCount = (m, sym) => subshells(m, sym).reduce((t, x) => t + x.e, 0);

  // ---- ionization energies of highly charged ions (data/ionization-energies.json: ion.series[sym][k-1] = energy to remove the k-th electron, eV) ----
  const ionSeries = (ion, sym) => (ion && ion.series && ion.series[sym]) || null;
  const ionTotal = series => (series ? series.reduce((t, v) => t + v, 0) : null);
  // Charge states grouped by the principal shell the removed electron came from, outermost shell first: [{n, from, to}] (k = from..to).
  function ionGroups(m, sym) {
    const byN = {}; subshells(m, sym).forEach(x => { byN[x.n] = (byN[x.n] || 0) + x.e; });
    const z = m.bySym[sym].z; let k = 0;
    const groups = Object.keys(byN).map(Number).sort((a, b) => b - a).map(n => { const g = {n, from: k + 1, to: k + byN[n]}; k += byN[n]; return g; });
    return k === z ? groups : [{n: 0, from: 1, to: z}];
  }
  // Isoelectronic sequence: energy to remove one more electron from the ion that keeps `electrons` electrons, for every element that has it.
  function isoelectronic(ion, m, electrons) {
    const out = [];
    for (const e of m.elements) { const s = ionSeries(ion, e.sym); if (s && e.z >= electrons) out.push({z: e.z, sym: e.sym, charge: e.z - electrons, ev: s[e.z - electrons]}); }
    return out;
  }
  const parseOx = e => (String(e.ox || '').match(/[+-]\d+/g) || []).map(Number);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // Charge-balanced formulas of two elements from their listed oxidation states (a rule of thumb, not a proof that the compound exists).
  function formulas(m, symA, symB) {
    const A = m.bySym[symA], B = m.bySym[symB];
    if (symA === symB) { const neg = parseOx(A).some(v => v < 0); return neg || A.state === 'Gas' ? [{a: symA, na: 2, b: null, nb: 0, qa: 0, qb: 0, kind: 'molecule'}] : []; }
    let cat = A, an = B;
    const chiA = A.chi === null ? Infinity : A.chi, chiB = B.chi === null ? Infinity : B.chi;
    if (chiA > chiB) { cat = B; an = A; }
    const pos = parseOx(cat).filter(v => v > 0), neg = parseOx(an).filter(v => v < 0).map(Math.abs), out = [];
    for (const c of pos) for (const a of neg) { const g = gcd(c, a); out.push({a: cat.sym, na: a / g, b: an.sym, nb: c / g, qa: c, qb: -a, kind: 'ionic'}); }
    return out;
  }

  // Atom counts of a formula that may contain brackets: "Ca(OH)2" -> {Ca: 1, O: 2, H: 2}; null when it cannot be read.
  function atomCounts(text) {
    const stack = [{}], re = /([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/y, s = String(text); let hit;
    while (re.lastIndex < s.length) {
      hit = re.exec(s); if (!hit) return null;
      if (hit[1]) { const top = stack[stack.length - 1]; top[hit[1]] = (top[hit[1]] || 0) + Number(hit[2] || 1); }
      else if (hit[3]) stack.push({});
      else { if (stack.length < 2) return null; const inner = stack.pop(), top = stack[stack.length - 1]; for (const [k, v] of Object.entries(inner)) top[k] = (top[k] || 0) + v * Number(hit[4] || 1); }
    }
    return stack.length === 1 ? stack[0] : null;
  }
  const formulaKey = counts => Object.keys(counts).sort().map(k => k + counts[k]).join(' ');
  // Well-known compounds, used to mark which charge-balanced formulas are real substances: formula, English, Chinese.
  const COMPOUNDS = `NaCl|sodium chloride|氯化钠;KCl|potassium chloride|氯化钾;LiF|lithium fluoride|氟化锂;NaF|sodium fluoride|氟化钠;KBr|potassium bromide|溴化钾;CsI|caesium iodide|碘化铯;NaI|sodium iodide|碘化钠;AgCl|silver chloride|氯化银;AgBr|silver bromide|溴化银;CaF2|calcium fluoride (fluorite)|氟化钙（萤石）;CaCl2|calcium chloride|氯化钙;MgCl2|magnesium chloride|氯化镁;BaF2|barium fluoride|氟化钡;AlF3|aluminium fluoride|氟化铝;AlCl3|aluminium chloride|氯化铝;FeCl2|iron(II) chloride|氯化亚铁;FeCl3|iron(III) chloride|氯化铁;UF4|uranium tetrafluoride|四氟化铀;UF6|uranium hexafluoride|六氟化铀;MgO|magnesium oxide|氧化镁;CaO|calcium oxide (quicklime)|氧化钙（生石灰）;BaO|barium oxide|氧化钡;Al2O3|aluminium oxide (alumina)|氧化铝;SiO2|silicon dioxide (quartz)|二氧化硅（石英）;TiO2|titanium dioxide|二氧化钛;ZrO2|zirconium dioxide|二氧化锆;Fe2O3|iron(III) oxide (hematite)|氧化铁（赤铁矿）;FeO|iron(II) oxide|氧化亚铁;Fe3O4|magnetite|四氧化三铁（磁铁矿）;CuO|copper(II) oxide|氧化铜;Cu2O|copper(I) oxide|氧化亚铜;ZnO|zinc oxide|氧化锌;PbO|lead(II) oxide|氧化铅;PbO2|lead dioxide|二氧化铅;MnO2|manganese dioxide|二氧化锰;Cr2O3|chromium(III) oxide|氧化铬;WO3|tungsten trioxide|三氧化钨;MoO3|molybdenum trioxide|三氧化钼;Y2O3|yttrium oxide|氧化钇;La2O3|lanthanum oxide|氧化镧;UO2|uranium dioxide|二氧化铀;U3O8|triuranium octoxide|八氧化三铀;ThO2|thorium dioxide|二氧化钍;Li2O|lithium oxide|氧化锂;P2O5|phosphorus pentoxide|五氧化二磷;SO3|sulfur trioxide|三氧化硫;ZnS|zinc sulfide|硫化锌;PbS|lead sulfide (galena)|硫化铅（方铅矿）;FeS2|pyrite|二硫化亚铁（黄铁矿）;CdTe|cadmium telluride|碲化镉;GaAs|gallium arsenide|砷化镓;GaN|gallium nitride|氮化镓;InP|indium phosphide|磷化铟;AlN|aluminium nitride|氮化铝;BN|boron nitride|氮化硼;TiN|titanium nitride|氮化钛;Si3N4|silicon nitride|氮化硅;SiC|silicon carbide|碳化硅;B4C|boron carbide|碳化硼;WC|tungsten carbide|碳化钨;LiH|lithium hydride|氢化锂;NaH|sodium hydride|氢化钠;CaH2|calcium hydride|氢化钙;PH3|phosphine|磷化氢;SiH4|silane|硅烷;HF|hydrogen fluoride|氟化氢;HBr|hydrogen bromide|溴化氢;H2O2|hydrogen peroxide|过氧化氢;NaOH|sodium hydroxide|氢氧化钠;KOH|potassium hydroxide|氢氧化钾;Ca(OH)2|calcium hydroxide|氢氧化钙;Mg(OH)2|magnesium hydroxide|氢氧化镁;Al(OH)3|aluminium hydroxide|氢氧化铝;Fe(OH)3|iron(III) hydroxide|氢氧化铁;H2SO4|sulfuric acid|硫酸;H2SO3|sulfurous acid|亚硫酸;HNO3|nitric acid|硝酸;HNO2|nitrous acid|亚硝酸;H3PO4|phosphoric acid|磷酸;H2CO3|carbonic acid|碳酸;HClO4|perchloric acid|高氯酸;HClO|hypochlorous acid|次氯酸;H3BO3|boric acid|硼酸;CaCO3|calcium carbonate (calcite)|碳酸钙（方解石）;Na2CO3|sodium carbonate|碳酸钠;K2CO3|potassium carbonate|碳酸钾;MgCO3|magnesium carbonate|碳酸镁;Li2CO3|lithium carbonate|碳酸锂;BaCO3|barium carbonate|碳酸钡;NaHCO3|sodium hydrogencarbonate|碳酸氢钠;CaMg(CO3)2|dolomite|白云石;Na2SO4|sodium sulfate|硫酸钠;CaSO4|calcium sulfate|硫酸钙;BaSO4|barium sulfate|硫酸钡;CuSO4|copper(II) sulfate|硫酸铜;FeSO4|iron(II) sulfate|硫酸亚铁;ZnSO4|zinc sulfate|硫酸锌;MgSO4|magnesium sulfate|硫酸镁;Al2(SO4)3|aluminium sulfate|硫酸铝;NaHSO4|sodium hydrogensulfate|硫酸氢钠;NaNO3|sodium nitrate|硝酸钠;KNO3|potassium nitrate|硝酸钾;AgNO3|silver nitrate|硝酸银;Ca(NO3)2|calcium nitrate|硝酸钙;Pb(NO3)2|lead(II) nitrate|硝酸铅;Na3PO4|sodium phosphate|磷酸钠;Ca3(PO4)2|calcium phosphate|磷酸钙;Ca5(PO4)3(OH)|hydroxyapatite|羟基磷灰石;Ca5(PO4)3F|fluorapatite|氟磷灰石;LiFePO4|lithium iron phosphate|磷酸铁锂;KMnO4|potassium permanganate|高锰酸钾;K2MnO4|potassium manganate|锰酸钾;K2Cr2O7|potassium dichromate|重铬酸钾;K2CrO4|potassium chromate|铬酸钾;KClO3|potassium chlorate|氯酸钾;NaClO|sodium hypochlorite|次氯酸钠;NaClO4|sodium perchlorate|高氯酸钠;NH4Cl|ammonium chloride|氯化铵;NH4NO3|ammonium nitrate|硝酸铵;(NH4)2SO4|ammonium sulfate|硫酸铵;BaTiO3|barium titanate|钛酸钡;SrTiO3|strontium titanate|钛酸锶;CaTiO3|perovskite|钛酸钙（钙钛矿）;PbTiO3|lead titanate|钛酸铅;LiNbO3|lithium niobate|铌酸锂;LiCoO2|lithium cobalt oxide|钴酸锂;LiMn2O4|lithium manganese oxide|锰酸锂;LaMnO3|lanthanum manganite|锰酸镧;YBa2Cu3O7|YBCO superconductor|钇钡铜氧超导体;MgAl2O4|spinel|尖晶石;Y3Al5O12|yttrium aluminium garnet (YAG)|钇铝石榴石;Mg2SiO4|forsterite|镁橄榄石;ZrSiO4|zircon|锆石;CaSiO3|wollastonite|硅灰石;Na2SiO3|sodium silicate|硅酸钠;KAlSi3O8|potassium feldspar|钾长石;NaAlSi3O8|albite|钠长石;CaWO4|scheelite|钨酸钙（白钨矿）;Na3AlF6|cryolite|冰晶石;CuFeS2|chalcopyrite|黄铜矿;CsPbBr3|caesium lead bromide|溴铅铯;CH3Cl|chloromethane|氯甲烷;CH2Cl2|dichloromethane|二氯甲烷;CHCl3|chloroform|氯仿;HCN|hydrogen cyanide|氰化氢;CH2O|formaldehyde|甲醛;CH2O2|formic acid|甲酸;C2H4O2|acetic acid|乙酸;C6H12O6|glucose|葡萄糖;CH4N2O|urea|尿素;C2H6OS|dimethyl sulfoxide|二甲基亚砜;COCl2|phosgene|光气;CS2|carbon disulfide|二硫化碳;OCS|carbonyl sulfide|硫化羰;SO2F2|sulfuryl fluoride|硫酰氟;SOF2|thionyl fluoride|亚硫酰氟`
    .split(';').map(x => { const [formula, en, zh] = x.split('|'), counts = atomCounts(formula); return {formula, en, zh, counts, key: formulaKey(counts)}; });
  // Names of all library compounds and molecules in the other panel languages: formula, Finnish, German, Japanese, French.
  const COMPOUND_NAMES = Object.fromEntries(`NaCl|natriumkloridi|Natriumchlorid|塩化ナトリウム|chlorure de sodium;KCl|kaliumkloridi|Kaliumchlorid|塩化カリウム|chlorure de potassium;LiF|litiumfluoridi|Lithiumfluorid|フッ化リチウム|fluorure de lithium;NaF|natriumfluoridi|Natriumfluorid|フッ化ナトリウム|fluorure de sodium;KBr|kaliumbromidi|Kaliumbromid|臭化カリウム|bromure de potassium;CsI|cesiumjodidi|Caesiumiodid|ヨウ化セシウム|iodure de césium;NaI|natriumjodidi|Natriumiodid|ヨウ化ナトリウム|iodure de sodium;AgCl|hopeakloridi|Silberchlorid|塩化銀|chlorure d’argent;AgBr|hopeabromidi|Silberbromid|臭化銀|bromure d’argent;CaF2|kalsiumfluoridi (fluoriitti)|Calciumfluorid (Fluorit)|フッ化カルシウム（蛍石）|fluorure de calcium (fluorite);CaCl2|kalsiumkloridi|Calciumchlorid|塩化カルシウム|chlorure de calcium;MgCl2|magnesiumkloridi|Magnesiumchlorid|塩化マグネシウム|chlorure de magnésium;BaF2|bariumfluoridi|Bariumfluorid|フッ化バリウム|fluorure de baryum;AlF3|alumiinifluoridi|Aluminiumfluorid|フッ化アルミニウム|fluorure d’aluminium;AlCl3|alumiinikloridi|Aluminiumchlorid|塩化アルミニウム|chlorure d’aluminium;FeCl2|rauta(II)kloridi|Eisen(II)-chlorid|塩化鉄(II)|chlorure de fer(II);FeCl3|rauta(III)kloridi|Eisen(III)-chlorid|塩化鉄(III)|chlorure de fer(III);UF4|uraanitetrafluoridi|Urantetrafluorid|四フッ化ウラン|tétrafluorure d’uranium;UF6|uraaniheksafluoridi|Uranhexafluorid|六フッ化ウラン|hexafluorure d’uranium;MgO|magnesiumoksidi|Magnesiumoxid|酸化マグネシウム|oxyde de magnésium;CaO|kalsiumoksidi (poltettu kalkki)|Calciumoxid (Branntkalk)|酸化カルシウム（生石灰）|oxyde de calcium (chaux vive);BaO|bariumoksidi|Bariumoxid|酸化バリウム|oxyde de baryum;Al2O3|alumiinioksidi (alumina)|Aluminiumoxid (Tonerde)|酸化アルミニウム（アルミナ）|oxyde d’aluminium (alumine);SiO2|piidioksidi (kvartsi)|Siliciumdioxid (Quarz)|二酸化ケイ素（石英）|dioxyde de silicium (quartz);TiO2|titaanidioksidi|Titandioxid|二酸化チタン|dioxyde de titane;ZrO2|zirkoniumdioksidi|Zirconiumdioxid|二酸化ジルコニウム|dioxyde de zirconium;Fe2O3|rauta(III)oksidi (hematiitti)|Eisen(III)-oxid (Hämatit)|酸化鉄(III)（赤鉄鉱）|oxyde de fer(III) (hématite);FeO|rauta(II)oksidi|Eisen(II)-oxid|酸化鉄(II)|oxyde de fer(II);Fe3O4|magnetiitti|Magnetit|四酸化三鉄（磁鉄鉱）|magnétite;CuO|kupari(II)oksidi|Kupfer(II)-oxid|酸化銅(II)|oxyde de cuivre(II);Cu2O|kupari(I)oksidi|Kupfer(I)-oxid|酸化銅(I)|oxyde de cuivre(I);ZnO|sinkkioksidi|Zinkoxid|酸化亜鉛|oxyde de zinc;PbO|lyijy(II)oksidi|Blei(II)-oxid|酸化鉛(II)|oxyde de plomb(II);PbO2|lyijydioksidi|Bleidioxid|二酸化鉛|dioxyde de plomb;MnO2|mangaanidioksidi|Mangandioxid|二酸化マンガン|dioxyde de manganèse;Cr2O3|kromi(III)oksidi|Chrom(III)-oxid|酸化クロム(III)|oxyde de chrome(III);WO3|volframitrioksidi|Wolframtrioxid|三酸化タングステン|trioxyde de tungstène;MoO3|molybdeenitrioksidi|Molybdäntrioxid|三酸化モリブデン|trioxyde de molybdène;Y2O3|yttriumoksidi|Yttriumoxid|酸化イットリウム|oxyde d’yttrium;La2O3|lantaanioksidi|Lanthanoxid|酸化ランタン|oxyde de lanthane;UO2|uraanidioksidi|Urandioxid|二酸化ウラン|dioxyde d’uranium;U3O8|triuraanioktoksidi|Triuranoctoxid|八酸化三ウラン|octaoxyde de triuranium;ThO2|toriumdioksidi|Thoriumdioxid|二酸化トリウム|dioxyde de thorium;Li2O|litiumoksidi|Lithiumoxid|酸化リチウム|oxyde de lithium;P2O5|fosforipentoksidi|Phosphorpentoxid|五酸化二リン|pentoxyde de phosphore;SO3|rikkitrioksidi|Schwefeltrioxid|三酸化硫黄|trioxyde de soufre;ZnS|sinkkisulfidi|Zinksulfid|硫化亜鉛|sulfure de zinc;PbS|lyijysulfidi (lyijyhohde)|Bleisulfid (Galenit)|硫化鉛（方鉛鉱）|sulfure de plomb (galène);FeS2|rikkikiisu (pyriitti)|Pyrit|二硫化鉄（黄鉄鉱）|pyrite;CdTe|kadmiumtelluridi|Cadmiumtellurid|テルル化カドミウム|tellurure de cadmium;GaAs|galliumarsenidi|Galliumarsenid|ヒ化ガリウム|arséniure de gallium;GaN|galliumnitridi|Galliumnitrid|窒化ガリウム|nitrure de gallium;InP|indiumfosfidi|Indiumphosphid|リン化インジウム|phosphure d’indium;AlN|alumiininitridi|Aluminiumnitrid|窒化アルミニウム|nitrure d’aluminium;BN|boorinitridi|Bornitrid|窒化ホウ素|nitrure de bore;TiN|titaaninitridi|Titannitrid|窒化チタン|nitrure de titane;Si3N4|piinitridi|Siliciumnitrid|窒化ケイ素|nitrure de silicium;SiC|piikarbidi|Siliciumcarbid|炭化ケイ素|carbure de silicium;B4C|boorikarbidi|Borcarbid|炭化ホウ素|carbure de bore;WC|volframikarbidi|Wolframcarbid|炭化タングステン|carbure de tungstène;LiH|litiumhydridi|Lithiumhydrid|水素化リチウム|hydrure de lithium;NaH|natriumhydridi|Natriumhydrid|水素化ナトリウム|hydrure de sodium;CaH2|kalsiumhydridi|Calciumhydrid|水素化カルシウム|hydrure de calcium;PH3|fosfiini|Phosphan (Phosphin)|ホスフィン|phosphine;SiH4|silaani|Silan|シラン|silane;HF|vetyfluoridi|Fluorwasserstoff|フッ化水素|fluorure d’hydrogène;HBr|vetybromidi|Bromwasserstoff|臭化水素|bromure d’hydrogène;H2O2|vetyperoksidi|Wasserstoffperoxid|過酸化水素|peroxyde d’hydrogène;NaOH|natriumhydroksidi|Natriumhydroxid|水酸化ナトリウム|hydroxyde de sodium;KOH|kaliumhydroksidi|Kaliumhydroxid|水酸化カリウム|hydroxyde de potassium;Ca(OH)2|kalsiumhydroksidi|Calciumhydroxid|水酸化カルシウム|hydroxyde de calcium;Mg(OH)2|magnesiumhydroksidi|Magnesiumhydroxid|水酸化マグネシウム|hydroxyde de magnésium;Al(OH)3|alumiinihydroksidi|Aluminiumhydroxid|水酸化アルミニウム|hydroxyde d’aluminium;Fe(OH)3|rauta(III)hydroksidi|Eisen(III)-hydroxid|水酸化鉄(III)|hydroxyde de fer(III);H2SO4|rikkihappo|Schwefelsäure|硫酸|acide sulfurique;H2SO3|rikkihapoke|Schweflige Säure|亜硫酸|acide sulfureux;HNO3|typpihappo|Salpetersäure|硝酸|acide nitrique;HNO2|typpihapoke|Salpetrige Säure|亜硝酸|acide nitreux;H3PO4|fosforihappo|Phosphorsäure|リン酸|acide phosphorique;H2CO3|hiilihappo|Kohlensäure|炭酸|acide carbonique;HClO4|perkloorihappo|Perchlorsäure|過塩素酸|acide perchlorique;HClO|hypokloorihapoke|Hypochlorige Säure|次亜塩素酸|acide hypochloreux;H3BO3|boorihappo|Borsäure|ホウ酸|acide borique;CaCO3|kalsiumkarbonaatti (kalsiitti)|Calciumcarbonat (Calcit)|炭酸カルシウム（方解石）|carbonate de calcium (calcite);Na2CO3|natriumkarbonaatti|Natriumcarbonat|炭酸ナトリウム|carbonate de sodium;K2CO3|kaliumkarbonaatti|Kaliumcarbonat|炭酸カリウム|carbonate de potassium;MgCO3|magnesiumkarbonaatti|Magnesiumcarbonat|炭酸マグネシウム|carbonate de magnésium;Li2CO3|litiumkarbonaatti|Lithiumcarbonat|炭酸リチウム|carbonate de lithium;BaCO3|bariumkarbonaatti|Bariumcarbonat|炭酸バリウム|carbonate de baryum;NaHCO3|natriumvetykarbonaatti|Natriumhydrogencarbonat|炭酸水素ナトリウム|hydrogénocarbonate de sodium;CaMg(CO3)2|dolomiitti|Dolomit|ドロマイト（苦灰石）|dolomite;Na2SO4|natriumsulfaatti|Natriumsulfat|硫酸ナトリウム|sulfate de sodium;CaSO4|kalsiumsulfaatti|Calciumsulfat|硫酸カルシウム|sulfate de calcium;BaSO4|bariumsulfaatti|Bariumsulfat|硫酸バリウム|sulfate de baryum;CuSO4|kupari(II)sulfaatti|Kupfer(II)-sulfat|硫酸銅(II)|sulfate de cuivre(II);FeSO4|rauta(II)sulfaatti|Eisen(II)-sulfat|硫酸鉄(II)|sulfate de fer(II);ZnSO4|sinkkisulfaatti|Zinksulfat|硫酸亜鉛|sulfate de zinc;MgSO4|magnesiumsulfaatti|Magnesiumsulfat|硫酸マグネシウム|sulfate de magnésium;Al2(SO4)3|alumiinisulfaatti|Aluminiumsulfat|硫酸アルミニウム|sulfate d’aluminium;NaHSO4|natriumvetysulfaatti|Natriumhydrogensulfat|硫酸水素ナトリウム|hydrogénosulfate de sodium;NaNO3|natriumnitraatti|Natriumnitrat|硝酸ナトリウム|nitrate de sodium;KNO3|kaliumnitraatti|Kaliumnitrat|硝酸カリウム|nitrate de potassium;AgNO3|hopeanitraatti|Silbernitrat|硝酸銀|nitrate d’argent;Ca(NO3)2|kalsiumnitraatti|Calciumnitrat|硝酸カルシウム|nitrate de calcium;Pb(NO3)2|lyijy(II)nitraatti|Blei(II)-nitrat|硝酸鉛(II)|nitrate de plomb(II);Na3PO4|natriumfosfaatti|Natriumphosphat|リン酸ナトリウム|phosphate de sodium;Ca3(PO4)2|kalsiumfosfaatti|Calciumphosphat|リン酸カルシウム|phosphate de calcium;Ca5(PO4)3(OH)|hydroksiapatiitti|Hydroxylapatit|ヒドロキシアパタイト（水酸燐灰石）|hydroxyapatite;Ca5(PO4)3F|fluoriapatiitti|Fluorapatit|フルオロアパタイト（フッ素燐灰石）|fluorapatite;LiFePO4|litiumrautafosfaatti|Lithiumeisenphosphat|リン酸鉄リチウム|phosphate de fer et de lithium;KMnO4|kaliumpermanganaatti|Kaliumpermanganat|過マンガン酸カリウム|permanganate de potassium;K2MnO4|kaliummanganaatti|Kaliummanganat|マンガン酸カリウム|manganate de potassium;K2Cr2O7|kaliumdikromaatti|Kaliumdichromat|二クロム酸カリウム|dichromate de potassium;K2CrO4|kaliumkromaatti|Kaliumchromat|クロム酸カリウム|chromate de potassium;KClO3|kaliumkloraatti|Kaliumchlorat|塩素酸カリウム|chlorate de potassium;NaClO|natriumhypokloriitti|Natriumhypochlorit|次亜塩素酸ナトリウム|hypochlorite de sodium;NaClO4|natriumperkloraatti|Natriumperchlorat|過塩素酸ナトリウム|perchlorate de sodium;NH4Cl|ammoniumkloridi|Ammoniumchlorid|塩化アンモニウム|chlorure d’ammonium;NH4NO3|ammoniumnitraatti|Ammoniumnitrat|硝酸アンモニウム|nitrate d’ammonium;(NH4)2SO4|ammoniumsulfaatti|Ammoniumsulfat|硫酸アンモニウム|sulfate d’ammonium;BaTiO3|bariumtitanaatti|Bariumtitanat|チタン酸バリウム|titanate de baryum;SrTiO3|strontiumtitanaatti|Strontiumtitanat|チタン酸ストロンチウム|titanate de strontium;CaTiO3|perovskiitti|Perowskit|チタン酸カルシウム（ペロブスカイト）|pérovskite;PbTiO3|lyijytitanaatti|Bleititanat|チタン酸鉛|titanate de plomb;LiNbO3|litiumniobaatti|Lithiumniobat|ニオブ酸リチウム|niobate de lithium;LiCoO2|litiumkobolttioksidi|Lithiumcobaltoxid|コバルト酸リチウム|oxyde de cobalt et de lithium;LiMn2O4|litiummangaanioksidi|Lithiummanganoxid|マンガン酸リチウム|oxyde de manganèse et de lithium;LaMnO3|lantaanimanganiitti|Lanthanmanganit|ランタンマンガナイト|manganite de lanthane;YBa2Cu3O7|YBCO-suprajohde|YBCO-Supraleiter|YBCO 超伝導体|supraconducteur YBCO;MgAl2O4|spinelli|Spinell|スピネル（尖晶石）|spinelle;Y3Al5O12|yttriumalumiinigranaatti (YAG)|Yttrium-Aluminium-Granat (YAG)|イットリウム・アルミニウム・ガーネット（YAG）|grenat d’yttrium et d’aluminium (YAG);Mg2SiO4|forsteriitti|Forsterit|フォルステライト（苦土橄欖石）|forstérite;ZrSiO4|zirkoni|Zirkon|ジルコン|zircon;CaSiO3|wollastoniitti|Wollastonit|珪灰石|wollastonite;Na2SiO3|natriumsilikaatti|Natriumsilicat|ケイ酸ナトリウム|silicate de sodium;KAlSi3O8|kalimaasälpä|Kalifeldspat|カリ長石|feldspath potassique;NaAlSi3O8|albiitti|Albit|曹長石|albite;CaWO4|scheeliitti|Scheelit|灰重石|scheelite;Na3AlF6|kryoliitti|Kryolith|氷晶石|cryolite;CuFeS2|kuparikiisu|Kupferkies (Chalkopyrit)|黄銅鉱|chalcopyrite;CsPbBr3|cesiumlyijybromidi|Caesiumbleibromid|臭化セシウム鉛|bromure de césium et de plomb;CH3Cl|kloorimetaani|Chlormethan|クロロメタン|chlorométhane;CH2Cl2|dikloorimetaani|Dichlormethan|ジクロロメタン|dichlorométhane;CHCl3|kloroformi|Chloroform|クロロホルム|chloroforme;HCN|syaanivety|Cyanwasserstoff|シアン化水素|cyanure d’hydrogène;CH2O|formaldehydi|Formaldehyd|ホルムアルデヒド|formaldéhyde;CH2O2|muurahaishappo|Ameisensäure|ギ酸|acide formique;C2H4O2|etikkahappo|Essigsäure|酢酸|acide acétique;C6H12O6|glukoosi|Glucose|グルコース|glucose;CH4N2O|urea|Harnstoff|尿素|urée;C2H6OS|dimetyylisulfoksidi|Dimethylsulfoxid|ジメチルスルホキシド|diméthylsulfoxyde;COCl2|fosgeeni|Phosgen|ホスゲン|phosgène;CS2|hiilidisulfidi (rikkihiili)|Kohlenstoffdisulfid|二硫化炭素|disulfure de carbone;OCS|karbonyylisulfidi|Carbonylsulfid|硫化カルボニル|sulfure de carbonyle;SO2F2|sulfuryylifluoridi|Sulfurylfluorid|フッ化スルフリル|fluorure de sulfuryle;SOF2|tionyylifluoridi|Thionylfluorid|フッ化チオニル|fluorure de thionyle;C3F8|oktafluoripropaani|Octafluorpropan|オクタフルオロプロパン|octafluoropropane;CF4|tetrafluorimetaani|Tetrafluormethan|テトラフルオロメタン（四フッ化炭素）|tétrafluorométhane;C2F6|heksafluorietaani|Hexafluorethan|ヘキサフルオロエタン|hexafluoroéthane;C4F8|oktafluorisyklobutaani|Octafluorcyclobutan|オクタフルオロシクロブタン|octafluorocyclobutane;C4F10|perfluoributaani|Perfluorbutan|パーフルオロブタン|perfluorobutane;SF6|rikkiheksafluoridi|Schwefelhexafluorid|六フッ化硫黄|hexafluorure de soufre;NF3|typpitrifluoridi|Stickstofftrifluorid|三フッ化窒素|trifluorure d’azote;SiF4|piitetrafluoridi|Siliciumtetrafluorid|四フッ化ケイ素|tétrafluorure de silicium;CHF3|trifluorimetaani|Trifluormethan|トリフルオロメタン|trifluorométhane;C2H2F4|tetrafluorietaani (R134a)|Tetrafluorethan (R134a)|テトラフルオロエタン（R134a）|tétrafluoroéthane (R134a);C12F27N|perfluoritributyyliamiini (kalibrointiaine)|Perfluortributylamin (Kalibriersubstanz)|パーフルオロトリブチルアミン（校正用）|perfluorotributylamine (étalon);H2|vety|Wasserstoff|水素|dihydrogène;H2O|vesi|Wasser|水|eau;N2|typpi|Stickstoff|窒素|diazote;O2|happi|Sauerstoff|酸素|dioxygène;CO|hiilimonoksidi|Kohlenstoffmonoxid|一酸化炭素|monoxyde de carbone;CO2|hiilidioksidi|Kohlenstoffdioxid|二酸化炭素|dioxyde de carbone;NH3|ammoniakki|Ammoniak|アンモニア|ammoniac;NO|typpimonoksidi|Stickstoffmonoxid|一酸化窒素|monoxyde d’azote;NO2|typpidioksidi|Stickstoffdioxid|二酸化窒素|dioxyde d’azote;N2O|dityppioksidi (ilokaasu)|Distickstoffmonoxid (Lachgas)|亜酸化窒素（一酸化二窒素）|protoxyde d’azote;SO2|rikkidioksidi|Schwefeldioxid|二酸化硫黄|dioxyde de soufre;H2S|rikkivety|Schwefelwasserstoff|硫化水素|sulfure d’hydrogène;HCl|vetykloridi|Chlorwasserstoff|塩化水素|chlorure d’hydrogène;CCl4|hiilitetrakloridi|Tetrachlorkohlenstoff|四塩化炭素|tétrachlorure de carbone;CH4|metaani|Methan|メタン|méthane;C2H2|asetyleeni (etyyni)|Acetylen (Ethin)|アセチレン|acétylène;C2H4|eteeni (etyleeni)|Ethen (Ethylen)|エチレン|éthylène;C2H6|etaani|Ethan|エタン|éthane;C3H8|propaani|Propan|プロパン|propane;C4H10|butaani|Butan|ブタン|butane;C6H6|bentseeni|Benzol|ベンゼン|benzène;C7H8|tolueeni|Toluol|トルエン|toluène;CH4O|metanoli|Methanol|メタノール|méthanol;C2H6O|etanoli|Ethanol|エタノール|éthanol;C3H6O|asetoni|Aceton|アセトン|acétone;C3H8O|isopropanoli|Isopropanol|イソプロパノール|isopropanol`
    .split(';').map(x => { const [formula, fi, de, ja, fr] = x.split('|'); return [formula, {fi, de, ja, fr}]; }));
  const compoundName = (c, lang) => c[lang] || (COMPOUND_NAMES[c.formula] || {})[lang] || c.en;
  // Library compounds built only from the chosen elements; those that use every one of them come first.
  function knownCompounds(symbols) {
    const chosen = new Set(symbols), all = [...COMPOUNDS, ...MOLECULES.map(x => { const counts = atomCounts(x.formula); return {formula: x.formula, en: x.en, zh: x.zh, counts, key: formulaKey(counts)}; })];
    return all.filter(c => { const used = Object.keys(c.counts); return used.every(s => chosen.has(s)) && (used.length > 1 || chosen.size === 1); })
      .map(c => ({...c, full: Object.keys(c.counts).length === chosen.size})).sort((a, b) => Object.keys(b.counts).length - Object.keys(a.counts).length);
  }
  // Charge-balanced formulas that contain every chosen element once, each in one of its listed oxidation states. A state set is kept only when no
  // positive element is more electronegative than a negative one. Returns [{counts, states: [[sym, n, charge]], atoms}], smallest first.
  function balancedFormulas(m, symbols, maxAtoms = 14) {
    const els = [...new Set(symbols)].map(s => m.bySym[s]); if (els.length < 2 || els.some(e => !e || e.chi === null)) return [];
    els.sort((a, b) => a.chi - b.chi || a.z - b.z);
    const options = els.map(parseOx), found = new Map();
    if (options.some(o => !o.some(v => v))) return [];
    const count = (qs, i, left, sum, ns) => {
      if (i === qs.length) {
        if (sum || ns.reduce((g, n) => gcd(g, n)) !== 1) return;
        const counts = {}; els.forEach((e, k) => { counts[e.sym] = ns[k]; });
        const key = formulaKey(counts), cost = els.reduce((t, e, k) => t + options[k].indexOf(qs[k]), 0), old = found.get(key);
        if (!old || cost < old.cost) found.set(key, {key, counts, cost, atoms: ns.reduce((a, b) => a + b), states: els.map((e, k) => [e.sym, ns[k], qs[k]])});
        return;
      }
      for (let n = 1; n <= left - (qs.length - 1 - i); n++) count(qs, i + 1, left - n, sum + n * qs[i], [...ns, n]);
    };
    const pick = (i, qs) => {
      if (i === els.length) { if (qs[0] > 0 && qs[qs.length - 1] < 0) count(qs, 0, maxAtoms, 0, []); return; }
      // Sorted by electronegativity: once a negative element appears, all later ones must be negative too.
      for (const q of options[i]) if (q && !(i && qs[i - 1] < 0 && q > 0 && els[i].chi > els[i - 1].chi)) pick(i + 1, [...qs, q]);
    };
    pick(0, []);
    return [...found.values()].sort((a, b) => a.atoms - b.atoms || a.cost - b.cost);
  }

  // ---- ion contaminants for MR-TOF and Penning traps (masses: data/ame2026.json) ----
  const U_KEV = 931494.10372, ELECTRON_U = 0.0005485799090441; // CODATA 2022
  const E_C = 1.602176634e-19, U_KG = 1.66053906892e-27;
  // rows [Z, A, element, mass excess keV, uncertainty keV, value extrapolated, uncertainty extrapolated]
  function nuclides(ame) {
    return ame.rows.map(r => ({z: r[0], a: r[1], sym: r[2], mass: r[1] + r[3] / U_KEV, unc: r[4] / U_KEV, extrapolated: !!r[5]}));
  }
  // Mass-to-charge ratio (u per elementary charge) of an ion made from a neutral of mass `mass`, after removing q electrons costing `ieSum` eV.
  const ionMz = (mass, q, ieSum = 0) => (mass - q * ELECTRON_U + ieSum / (U_KEV * 1000)) / q;
  const cyclotronHz = (mz, B) => E_C * B / (2 * Math.PI * mz * U_KG);
  // Ligand species: natural isotopes of the chosen elements (minor ones only when asked), with the element's maximum count.
  function ligandSpecies(m, nuc, elements, minor) {
    const byKey = new Map(nuc.map(n => [n.sym + n.a, n])), out = [];
    for (const {sym, max} of elements) {
      const iso = (m.bySym[sym] && m.bySym[sym].iso) || [];
      if (!iso.length || !(max > 0)) continue;
      const top = iso.reduce((a, b) => (b.pct > a.pct ? b : a));
      for (const i of iso) if (i === top || (minor && i.pct >= 0.01)) {
        const n = byKey.get(sym + i.a); if (n) out.push({sym, a: i.a, mass: n.mass, frac: i.pct / 100, main: i === top, max});
      }
    }
    return out;
  }
  // Every combination of ligand isotopes with at most maxAtoms atoms (and each element within its own maximum).
  function ligandSets(species, maxAtoms, limit = 40000) {
    const out = [{parts: [], mass: 0, atoms: 0, abundance: 1}], used = {};
    const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
    const abundance = parts => { const by = {}; let p = 1; for (const [sp, n] of parts) { (by[sp.sym] = by[sp.sym] || []).push(n); p *= Math.pow(sp.frac, n) / fact(n); } for (const list of Object.values(by)) p *= fact(list.reduce((t, n) => t + n, 0)); return p; };
    (function walk(start, parts, mass, atoms) {
      for (let i = start; i < species.length && out.length < limit; i++) {
        const sp = species[i];
        for (let n = 1; atoms + n <= maxAtoms && (used[sp.sym] || 0) + n <= sp.max && out.length < limit; n++) {
          const next = [...parts, [sp, n]]; out.push({parts: next, mass: mass + n * sp.mass, atoms: atoms + n, abundance: abundance(next)});
          used[sp.sym] = (used[sp.sym] || 0) + n; walk(i + 1, next, mass + n * sp.mass, atoms + n); used[sp.sym] -= n;
        }
      }
    })(0, [], 0, 0);
    return out;
  }
  // Name, symbol (any of the six languages) or alternative spelling -> element.
  const ELEMENT_ALIASES = {caesium: 'Cs', cesium: 'Cs', aluminum: 'Al', aluminium: 'Al', sulphur: 'S'};
  function elementByText(m, text) {
    const q = String(text).trim(), low = q.toLowerCase(); if (!q) return null;
    if (m.bySym[q]) return m.bySym[q];
    return m.elements.find(e => e.sym.toLowerCase() === low) || m.bySym[ELEMENT_ALIASES[low]] || m.elements.find(e => Object.values(e.names || {}).some(n => String(n).toLowerCase() === low)) || null;
  }
  /* A typed nucleus: "132Sn", "Sn-132", "tin 132m", "132mSn", "178m2Hf", "133Cs2+", "铯133", "Cs".
     Returns {element, a: number|null, state: ''|'m'|'n'|…, q: number|null} or null. */
  function parseNuclide(m, text) {
    let s = String(text || '').normalize('NFKC').trim(), q = null, a = null, state = '';
    const chg = s.match(/\s*(?:\^)?(\d*)\s*\+$/); if (chg) { q = Number(chg[1] || 1); s = s.slice(0, chg.index).trim(); }
    const num = s.match(/\d+(?:\s*([mnpqrx])(\d?)(?![a-z]))?/);
    if (num) {
      a = Number(num[0].match(/\d+/)[0]);
      if (num[1]) state = num[1] === 'm' && num[2] === '2' ? 'n' : num[1] === 'm' && num[2] === '3' ? 'p' : num[1];
      s = (s.slice(0, num.index) + ' ' + s.slice(num.index + num[0].length));
    }
    s = s.replace(/[-_\s]+/g, ' ').trim();
    let element = elementByText(m, s);
    if (!element) { // isomer mark written after the symbol: "132Snm", "Sn m"
      const tail = s.match(/^(.+?) ?([mnpq])$/); if (tail) { element = elementByText(m, tail[1]); if (element) state = tail[2]; }
    }
    return element ? {element, a, state, q} : null;
  }
  // A short formula such as "F", "OH", "F2", "H2O", "19F", "13C 16O2" -> [{sym, a, n}] (most abundant isotope unless a mass number is written).
  function parseFormula(m, text) {
    const s = String(text || '').normalize('NFKC').replace(/\s+/g, ' ').trim(), out = [], re = /\s*(\d*)([A-Z][a-z]?)(\d*)/y;
    if (!s) return out;
    while (re.lastIndex < s.length) {
      const hit = re.exec(s); if (!hit) return null;
      const el = m.bySym[hit[2]], n = Number(hit[3] || 1); if (!el || n < 1 || n > 40) return null;
      const iso = el.iso || [], a = hit[1] ? Number(hit[1]) : iso.length ? iso.reduce((x, y) => (y.pct > x.pct ? y : x)).a : null;
      if (a === null) return null;
      out.push({sym: el.sym, a, n});
    }
    return out;
  }
  // The ion being looked for: nucleus, optionally excited, optionally bound to the atoms in `attached` [{sym, a, n}].
  // One ion typed by hand: '132Sb', '116Sn16O+', 'C3F8', '40Ar 2+' or '40Ar++'. A number directly after an element counts atoms,
  // so a charge above 1 needs a space, a ^ or repeated plus signs. Elements without a mass number get their most abundant isotope.
  function parseIon(m, nuc, text) {
    const s = String(text || '').normalize('NFKC').trim(), hit = /^(.*?)(?:(?:\s+|\^)(\d{1,2})\+|(\++))?$/.exec(s), q = hit[2] ? Number(hit[2]) : hit[3] ? hit[3].length : 1;
    // '116Sn16O' means tin-116 with oxygen-16: after an element with a mass number, a number that is a natural isotope of the next element is a mass number.
    const spaced = hit[1].replace(/-/g, ' ').replace(/(\d[A-Z][a-z]?)(\d{1,3})(?=([A-Z][a-z]?))/g, (all, el, a, next) => ((m.bySym[next] || m.bySym[next[0]] || {iso: []}).iso || []).some(i => i.a === Number(a)) ? el + ' ' + a : all);
    const list = parseFormula(m, spaced); if (!list || !list.length || q < 1) return null;
    const parts = list.map(p => { const n = nuc.find(x => x.sym === p.sym && x.a === p.a), iso = m.bySym[p.sym].iso || []; return n && [{sym: p.sym, a: p.a, mass: n.mass, main: n.z < 18 && iso.length > 0 && iso.reduce((x, y) => (y.pct > x.pct ? y : x)).a === p.a}, p.n, n]; });
    if (parts.some(p => !p) || q > parts.reduce((t, p) => t + p[2].z * p[1], 0)) return null;
    return parts.length === 1 && parts[0][1] === 1 ? {core: parts[0][2], parts: [], q} : {core: null, parts: parts.map(p => [p[0], p[1]]), q};
  }
  // Half-life text of NUBASE ('2.080 us', '39.7 s', '1.2 ky', 'stable') in seconds; undefined when it is not a number.
  const TIME_UNITS = {ys: 1e-24, zs: 1e-21, as: 1e-18, fs: 1e-15, ps: 1e-12, ns: 1e-9, us: 1e-6, ms: 1e-3, s: 1, m: 60, h: 3600, d: 86400, y: 31556926, ky: 31556926e3, My: 31556926e6, Gy: 31556926e9, Ty: 31556926e12, Py: 31556926e15, Ey: 31556926e18, Zy: 31556926e21, Yy: 31556926e24};
  function lifeSeconds(text) {
    if (/^stable/.test(text || '')) return Infinity; const hit = /^([<>~]?)\s*([\d.]+(?:[eE][+-]?\d+)?)\s*([a-zA-Z]+)/.exec(text || '');
    return hit && TIME_UNITS[hit[3]] ? Number(hit[2]) * TIME_UNITS[hit[3]] : undefined;
  }
  function targetIon(nuc, target, ionization) {
    const tn = nuc.find(n => n.z === target.z && n.a === target.a); if (!tn) throw new RangeError('unknown target nuclide');
    const parts = (target.attached || []).map(p => { const hit = nuc.find(n => n.sym === p.sym && n.a === p.a); if (!hit) throw new RangeError('unknown attached nuclide ' + p.a + p.sym); return [{sym: p.sym, a: p.a, mass: hit.mass}, p.n]; });
    const mass = tn.mass + (target.excitationKeV || 0) / U_KEV + parts.reduce((t, [sp, n]) => t + n * sp.mass, 0);
    const series = !parts.length && ionization && ionization.series && ionization.series[tn.sym];
    const ie = series ? series.slice(0, target.q).reduce((t, v) => t + v, 0) : 0;
    return {nuclide: tn, parts, mass, mz: ionMz(mass, target.q, ie), extrapolated: tn.extrapolated};
  }
  // Real gases, solvents and calibrants with their usual fragment ions: [formula, English, Chinese, fragments, ring size].
  const MOLECULES = [
    ['C3F8', 'octafluoropropane', '八氟丙烷', 'CF CF2 CF3 C2F4 C2F5 C3F5 C3F6 C3F7'], ['CF4', 'tetrafluoromethane', '四氟化碳', 'C F CF CF2 CF3'],
    ['C2F6', 'hexafluoroethane', '六氟乙烷', 'CF CF2 CF3 C2F4 C2F5'], ['C4F8', 'octafluorocyclobutane', '八氟环丁烷', 'CF CF3 C2F4 C3F5'],
    ['C4F10', 'perfluorobutane', '全氟丁烷', 'CF3 C2F4 C2F5 C3F7 C4F9'], ['SF6', 'sulfur hexafluoride', '六氟化硫', 'SF SF2 SF3 SF4 SF5'],
    ['NF3', 'nitrogen trifluoride', '三氟化氮', 'N F NF NF2'], ['SiF4', 'silicon tetrafluoride', '四氟化硅', 'Si SiF SiF2 SiF3'],
    ['CHF3', 'trifluoromethane', '三氟甲烷', 'CF CHF2 CF3'], ['C2H2F4', 'tetrafluoroethane (R134a)', '四氟乙烷（R134a）', 'CH2F CF3 C2H2F3'],
    ['C12F27N', 'perfluorotributylamine (calibrant)', '全氟三丁胺（校准物）', 'CF3 C2F4 C3F5 C4F9 C5F10N C8F16N'],
    ['H2', 'hydrogen', '氢气', 'H'], ['H2O', 'water', '水', 'H O OH'], ['N2', 'nitrogen', '氮气', 'N'], ['O2', 'oxygen', '氧气', 'O'],
    ['CO', 'carbon monoxide', '一氧化碳', 'C O'], ['CO2', 'carbon dioxide', '二氧化碳', 'C O CO'], ['NH3', 'ammonia', '氨', 'N NH NH2'],
    ['NO', 'nitric oxide', '一氧化氮', 'N O'], ['NO2', 'nitrogen dioxide', '二氧化氮', 'N O NO'], ['N2O', 'nitrous oxide', '一氧化二氮', 'N O N2 NO'],
    ['SO2', 'sulfur dioxide', '二氧化硫', 'S O SO'], ['H2S', 'hydrogen sulfide', '硫化氢', 'S HS'], ['HCl', 'hydrogen chloride', '氯化氢', 'H Cl'],
    ['CCl4', 'carbon tetrachloride', '四氯化碳', 'Cl CCl CCl2 CCl3'], ['CH4', 'methane', '甲烷', 'C CH CH2 CH3'],
    ['C2H2', 'acetylene', '乙炔', 'C C2 C2H'], ['C2H4', 'ethylene', '乙烯', 'C2H2 C2H3'], ['C2H6', 'ethane', '乙烷', 'C2H2 C2H3 C2H4 C2H5'],
    ['C3H8', 'propane', '丙烷', 'C2H3 C2H4 C2H5 C3H3 C3H5 C3H7'], ['C4H10', 'butane', '丁烷', 'C2H5 C3H5 C3H7 C4H9'],
    ['C6H6', 'benzene', '苯', 'C4H4 C6H5', 6], ['C7H8', 'toluene', '甲苯', 'C5H5 C7H7', 6],
    ['CH4O', 'methanol', '甲醇', 'CH3 CHO CH2O CH3O'], ['C2H6O', 'ethanol', '乙醇', 'CH3O C2H5 C2H5O'],
    ['C3H6O', 'acetone', '丙酮', 'CH3 C2H3O'], ['C3H8O', 'isopropanol', '异丙醇', 'C2H3O C2H5O C3H7']
  ].map(([formula, en, zh, frags, ring]) => ({formula, en, zh, fragments: frags.split(' '), ring: ring || 0}));
  // Ion building block of a formula such as "C3F8" (most abundant isotopes).
  function moleculeSet(m, nuc, formula) {
    const atoms = parseFormula(m, formula); if (!atoms || !atoms.length) return null;
    let mass = 0, abundance = 1, count = 0; const parts = [];
    for (const p of atoms) {
      const hit = nuc.find(n => n.sym === p.sym && n.a === p.a); if (!hit) return null;
      const iso = ((m.bySym[p.sym] || {}).iso || []).find(i => i.a === p.a), frac = iso ? iso.pct / 100 : 1;
      parts.push([{sym: p.sym, a: p.a, mass: hit.mass, frac, main: !/^\s*\d/.test(formula)}, p.n]); mass += p.n * hit.mass; count += p.n; abundance *= Math.pow(frac, p.n);
    }
    return {parts, mass, atoms: count, abundance};
  }
  // Every library molecule and fragment once, remembering which molecules it can come from.
  function libraryIons(m, nuc) {
    const by = new Map();
    for (const mol of MOLECULES) for (const [formula, parent] of [[mol.formula, true], ...mol.fragments.map(f => [f, false])]) {
      let ion = by.get(formula);
      if (!ion) { const set = moleculeSet(m, nuc, formula); if (!set) continue; by.set(formula, ion = {...set, formula, is: null, of: []}); }
      if (parent) ion.is = mol; else ion.of.push(mol);
    }
    return [...by.values()];
  }
  /* Ions whose m/q lies within `ppm` of the target ion.
     opts: {nuclides, species, maxAtoms, core: 'none'|'natural'|'all', natural: Set("Sn116"), target: {z, a, q, excitationKeV, attached}, qMax, ppm, ionization, limit} */
  function contaminants(opts) {
    const {nuclides: nuc, species, maxAtoms, core, natural, target, qMax, ppm, ionization, limit = 200} = opts;
    const ion = targetIon(nuc, target, ionization), tn = ion.nuclide, targetMz = ion.mz;
    const ieSum = (sym, q) => { const s = ionization && ionization.series && ionization.series[sym]; return s ? s.slice(0, q).reduce((t, v) => t + v, 0) : 0; };
    const composition = (c, parts) => { const by = {}; if (c) by[c.sym + c.a] = 1; for (const [sp, n] of parts) by[sp.sym + sp.a] = (by[sp.sym + sp.a] || 0) + n; return Object.keys(by).sort().map(k => k + ':' + by[k]).join(); };
    const own = composition(tn, ion.parts), totalA = tn.a + ion.parts.reduce((t, [sp, n]) => t + sp.a * n, 0);
    // Half-lives in seconds by "Z,A"; a nuclide without a known value is kept.
    const lifeOf = c => (c && opts.life ? opts.life.get(c.z + ',' + c.a) : undefined), alive = seconds => !(opts.minLife > 0 && seconds < opts.minLife);
    const cores = core === 'none' ? [] : nuc.filter(n => n.z > 0 && (core === 'all' || natural.has(n.sym + n.a)) && alive(lifeOf(n))).sort((a, b) => a.mass - b.mass);
    const sets = ligandSets(species, maxAtoms), out = [], half = targetMz * ppm * 1e-6;
    const lower = x => { let lo = 0, hi = cores.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (cores[mid].mass < x) lo = mid + 1; else hi = mid; } return lo; };
    let total = 0;
    // Uncertainty of the distance to the ion of interest (relative to its m/q). A nuclide that sits in both ions counts once, with the
    // difference of its two weights, so a common part cancels; correlations between different nuclides are left out.
    const uncOf = new Map(nuc.map(n => [n.sym + n.a, n.unc || 0])), targetWeights = new Map([[tn.sym + tn.a, 1 / target.q]]);
    for (const [sp, n] of ion.parts) targetWeights.set(sp.sym + sp.a, (targetWeights.get(sp.sym + sp.a) || 0) + n / target.q);
    const sigma = (c, set, q) => {
      const w = new Map([...targetWeights].map(([k, v]) => [k, -v])), put = (k, v) => w.set(k, (w.get(k) || 0) + v);
      if (c) put(c.sym + c.a, 1 / q); for (const [sp, n] of set.parts) put(sp.sym + sp.a, n / q);
      let v = ((set.dE || 0) / U_KEV / q) ** 2 + ((target.excitationUnc || 0) / U_KEV / target.q) ** 2; for (const [k, x] of w) v += (x * (uncOf.get(k) || 0)) ** 2;
      return Math.sqrt(v) / targetMz;
    };
    const add = (c, set, q) => {
      const same = q === target.q && composition(c, set.parts) === own, atoms = (c ? 1 : 0) + set.parts.reduce((t, [sp, n]) => t + n, 0), a = (c ? c.a : 0) + set.parts.reduce((t, [sp, n]) => t + sp.a * n, 0);
      if (same && !target.excitationKeV && !set.keV) return; // the target itself
      const kind = same ? 'isomer' : atoms > 1 ? 'molecule' : q === target.q && a === totalA ? 'isobar' : 'atomic';
      if (!set.own && (kind === 'isomer' && opts.isomers !== undefined || kind === 'isobar' && opts.isobars !== undefined)) return; // these two groups have their own lists below
      if (q > (c ? c.z : 0) + set.parts.reduce((t, [sp, n]) => t + n, 0) * 100) return;
      const mz = ionMz((c ? c.mass : 0) + set.mass, q, c && !set.atoms ? ieSum(c.sym, q) : 0), d = mz - targetMz;
      if (Math.abs(d) > half && !set.hand) return;
      total++; out.push({kind, hand: !!set.hand, state: set.state || '', keV: set.keV || 0, core: c, parts: set.parts, q, mz, delta: d, ppm: d / targetMz * 1e6, resolving: d === 0 ? Infinity : targetMz / Math.abs(d), abundance: set.abundance, extrapolated: !!(c && c.extrapolated), sigma: sigma(c, set, q), life: set.state && set.state !== 'g' ? set.life : lifeOf(c)});
    };
    for (let q = 1; q <= qMax; q++) {
      const need = (targetMz + 0) * q + q * ELECTRON_U;
      for (const set of sets) {
        if (set.atoms) add(null, set, q);
        if (cores.length) { const slack = half * q + 1e-3; for (let i = lower(need - set.mass - slack); i < cores.length && cores[i].mass <= need - set.mass + slack; i++) if (q <= cores[i].z) add(cores[i], set, q); }
      }
    }
    if (opts.library) { // known molecules and fragments, also those with more atoms than the combinations above
      const key = (c, parts, q) => composition(c, parts) + '/' + q, seen = new Map(out.map(x => [key(x.core, x.parts, x.q), x]));
      for (let q = 1; q <= qMax; q++) for (const ion2 of opts.library) {
        let hit = seen.get(key(null, ion2.parts, q));
        if (!hit) { const n = out.length; add(null, ion2, q); if (out.length > n) seen.set(key(null, ion2.parts, q), hit = out[n]); }
        if (hit) hit.molecule = ion2;
      }
    }
    if (opts.isobars) for (const n of nuc) if (n.a === totalA && n.z > 0 && !(n === tn && !ion.parts.length)) {
      if (alive(lifeOf(n))) add(n, {parts: [], mass: 0, atoms: 0, abundance: 1, own: true}, target.q);
      for (const x of (opts.states && opts.states.get(n.z + ',' + n.a)) || []) if (alive(x.life)) add(n, {parts: [], mass: x.keV / U_KEV, atoms: 0, abundance: 1, own: true, state: x.state, keV: x.keV, dE: x.dE, life: x.life}, target.q); // isomers of the isobars
    }
    for (const x of opts.isomers || []) if (Math.abs(x.keV - (target.excitationKeV || 0)) > 1e-9 && alive(x.life)) // the ground state has keV = 0
      add(tn, {parts: ion.parts, mass: ion.parts.reduce((t, [sp, n]) => t + n * sp.mass, 0) + x.keV / U_KEV, atoms: ion.parts.length, abundance: 1, own: true, state: x.state, keV: x.keV, dE: x.dE, life: x.life}, target.q);
    for (const x of opts.extra || []) { // ions typed by hand, also outside the window
      const key = composition(x.core, x.parts) + '/' + x.q, hit = out.find(c => !c.keV && composition(c.core, c.parts) + '/' + c.q === key);
      if (hit) hit.hand = true; else add(x.core, {parts: x.parts, mass: x.parts.reduce((t, [sp, n]) => t + n * sp.mass, 0), atoms: x.parts.length, abundance: 1, own: true, hand: true}, x.q);
    }
    out.sort((a, b) => Math.abs(a.ppm) - Math.abs(b.ppm) || a.q - b.q);
    const first = c => c.hand || c.kind === 'isobar' || c.kind === 'isomer'; let room = Math.max(0, limit - out.filter(first).length);
    return {targetMz, target: tn, total, truncated: sets.length >= 40000, list: out.filter(c => first(c) || room-- > 0)};
  }

  // ---- MR-TOF and Penning-trap settings of the Contaminants tab ----------------------------------------------
  // Times in µs. For the ion of interest: total = offset + through + laps * lap, where `through` is the flight without
  // any closed lap (0 < through <= lap), so the three numbers a user knows (total, lap, offset) fix the lap number.
  // t = delay + t0 + N * lap. t0 (`through`) is the flight outside the turns; it is what remains of `total`
  // unless `outside` gives it, and then the total follows from the nearest whole number of turns.
  // Width: w(N)^2 = w0^2 + (N * perLap)^2, so R = (t0 + N * lap) / (2 w) approaches lap / (2 perLap).
  function mrInstrument({total, lap, offset = 0, width, resolving, fromWidth = false, perLap = 0, outside = null}) {
    if (outside !== null && !(outside > 0)) throw new Error('Invalid MR-TOF time outside the turns');
    if (!(total - offset > 0 && lap > 0 && offset >= 0 && perLap >= 0) || !(fromWidth ? width > 0 : resolving > 0)) throw new Error('Invalid MR-TOF time, width or resolving power');
    const laps = outside === null ? Math.max(0, Math.ceil((total - offset) / lap - 1e-9) - 1) : Math.max(0, Math.round((total - offset - outside) / lap));
    const time = outside === null ? total : offset + outside + laps * lap, flight = time - offset, through = outside === null ? flight - laps * lap : outside;
    const base = fromWidth ? width : flight / (2 * resolving), growth = fromWidth ? perLap : 0, fwhm = Math.hypot(base, laps * growth);
    return {total: time, lap, offset, flight, laps, through, base, perLap: growth, fwhm, resolving: flight / (2 * fwhm), limit: growth > 0 ? lap / (2 * growth) : Infinity, fromWidth};
  }
  const mrResolvingAt = (inst, laps) => (inst.through + laps * inst.lap) / (2 * Math.hypot(inst.base, laps * inst.perLap)); // same bunch width, other lap numbers
  function erfc(x) { // Numerical Recipes rational approximation, relative error < 1.2e-7
    const z = Math.abs(x), t = 1 / (1 + z / 2), c = [-1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587, -0.82215223, 0.17087277];
    const y = t * Math.exp(-z * z + c.reduceRight((a, b) => a * t + b, 0)); return x >= 0 ? y : 2 - y;
  }
  // ---- fit of a counted spectrum ------------------------------------------------------------
  // Gaussian peaks integrated over each bin; Poisson likelihood; Fisher scoring with damping. Peak p has the
  // width scale * start.w (one common scale, fixed at 1 unless freeWidth). Uncertainties: inverse Fisher matrix.
  function solveSpd(A, B) { // Cholesky solution of A X = B; null when A is not positive definite
    const n = A.length, L = A.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let v = A[i][j]; for (let k = 0; k < j; k++) v -= L[i][k] * L[j][k]; if (i === j) { if (!(v > 1e-12 * A[i][i])) return null; L[i][i] = Math.sqrt(v); } else L[i][j] = v / L[j][j]; }
    return B.map(b => { const y = Array.from(b); for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) y[i] -= L[i][k] * y[k]; y[i] /= L[i][i]; } for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) y[i] -= L[k][i] * y[k]; y[i] /= L[i][i]; } return y; });
  }
  // Unit peak: a Gaussian of standard deviation 1, folded with an exponential tail of length tail towards larger z when tail > 0.
  function peakShape(tail = 0) {
    const cdf = z => (z < 0 ? erfc(-z / Math.SQRT2) / 2 : 1 - erfc(z / Math.SQRT2) / 2);
    if (!(tail > 0)) return {tail: 0, cdf, pdf: z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), end: 7};
    const k = Math.max(0.05, tail), late = z => { const c = cdf(z - 1 / k); return c > 0 ? Math.exp(Math.log(c) - z / k + 1 / (2 * k * k)) : 0; };
    return {tail: k, cdf: z => Math.max(0, cdf(z) - late(z)), pdf: z => late(z) / k, end: 7 + 14 * k};
  }
  // One counted spectrum: Poisson numbers from the exact content of every bin. random gives numbers in [0, 1); draw(mean, random) a Poisson number.
  function countSpectrum({lo, bw, bins, peaks, background = 0, tail = 0}, random, draw) {
    const {cdf, end} = peakShape(tail), counts = new Array(bins).fill(0);
    for (const p of peaks) for (let i = Math.max(0, Math.floor((p.x - 5 * p.s - lo) / bw)), last = Math.min(bins - 1, Math.floor((p.x + (end - 2) * p.s - lo) / bw)); i <= last; i++) counts[i] += draw(p.n * (cdf((lo + (i + 1) * bw - p.x) / p.s) - cdf((lo + i * bw - p.x) / p.s)), random);
    if (background > 0) for (let i = 0; i < bins; i++) counts[i] += draw(background, random);
    return counts;
  }
  function fitPeaks({lo, bw, counts, starts, freeWidth = false, tail = 0, background = false}) {
    const bins = counts.length, total = counts.reduce((a, b) => a + b, 0), m = starts.length, W = freeWidth ? 2 * m : -1, G = background ? 2 * m + (freeWidth ? 1 : 0) : -1, k = 2 * m + (freeWidth ? 1 : 0) + (background ? 1 : 0), FWHM = 2.354820045, EPS = 1e-6;
    if (!(bw > 0) || !bins || !m || !starts.every(p => p.w > 0 && Number.isFinite(p.x) && p.n > 0)) throw new Error('Invalid peak fit input');
    if (total < 3 * m) return null;
    const {cdf, pdf: phi, end} = peakShape(tail), wide = Math.max(...starts.map(p => p.w));
    function model(v, slopes) {
      const mu = new Float64Array(bins).fill(EPS + (background ? v[G] : 0)), J = slopes ? [] : null, scale = freeWidth ? v[W] : 1;
      for (let p = 0; p < m; p++) {
        const s = starts[p].w * scale / FWHM, n = v[2 * p], x = v[2 * p + 1], a = Math.max(0, Math.floor((x - 7 * s - lo) / bw)), b = Math.min(bins - 1, Math.floor((x + end * s - lo) / bw));
        let z0 = (lo + a * bw - x) / s, c0 = cdf(z0), f0 = phi(z0);
        for (let i = a; i <= b; i++) { const z1 = (lo + (i + 1) * bw - x) / s, c1 = cdf(z1), f1 = phi(z1); mu[i] += n * (c1 - c0); if (J) J.push([i, p, c1 - c0, n * (f0 - f1) / s, n * (f0 * z0 - f1 * z1) / scale]); z0 = z1; c0 = c1; f0 = f1; }
      }
      let deviance = 0; for (let i = 0; i < bins; i++) deviance += 2 * (mu[i] - counts[i] + (counts[i] ? counts[i] * Math.log(counts[i] / mu[i]) : 0));
      return {mu, J, deviance};
    }
    function normal(v) {
      const {mu, J, deviance} = model(v, true), F = Array.from({length: k}, () => new Float64Array(k)), g = new Float64Array(k), rows = Array.from({length: bins}, () => []);
      for (const [i, p, dn, dx, ds] of J) { const row = rows[i]; row.push([2 * p, dn], [2 * p + 1, dx]); if (freeWidth) { const last = row.find(e => e[0] === 2 * m); if (last) last[1] += ds; else row.push([2 * m, ds]); } }
      if (background) for (const row of rows) row.push([G, 1]);
      rows.forEach((row, i) => { const r = counts[i] / mu[i] - 1; for (const [a, da] of row) { g[a] += r * da; for (const [b, db] of row) F[a][b] += da * db / mu[i]; } });
      return {F, g, deviance, mu};
    }
    let v = starts.flatMap(p => [p.n, p.x]).concat(freeWidth ? [1] : [], background ? [Math.max(0.05, Math.min(...[0.1, 0.25, 0.5].map(q => [...counts].sort((a, b) => a - b)[Math.floor(q * (bins - 1))])))] : []), now = normal(v), lambda = 1e-3, converged = false;
    for (let step = 0; step < 200; step++) {
      // Finished when the remaining step is below 0.003 standard deviations.
      const rest = solveSpd(now.F, [now.g]); if (rest && now.g.reduce((a, g, i) => a + g * rest[0][i], 0) < 1e-5) { converged = true; break; }
      const A = now.F.map((row, i) => { const r = Array.from(row); r[i] = r[i] * (1 + lambda) + 1e-12; return r; }), d = solveSpd(A, [now.g]);
      if (!d) { lambda *= 10; if (lambda > 1e12) break; continue; }
      const next = v.map((x, i) => (i === G ? Math.max(1e-4, x + d[0][i]) : i === W ? Math.min(5, Math.max(0.2, x + d[0][i])) : i % 2 ? Math.min(lo + bins * bw, Math.max(lo, x + Math.max(-wide, Math.min(wide, d[0][i])))) : Math.max(1e-3, x + d[0][i]))), trial = model(next);
      if (trial.deviance <= now.deviance + 1e-12) { v = next; now = normal(v); lambda = Math.max(1e-9, lambda / 10); } else { lambda *= 10; if (lambda > 1e12) break; }
    }
    const unit = Array.from({length: k}, (_, i) => Array.from({length: k}, (_, j) => (i === j ? 1 : 0))), cov = solveSpd(now.F, unit), err = i => { const e = cov ? Math.sqrt(cov[i][i]) : NaN; return Number.isFinite(e) ? e : null; };
    // Pearson chi-square over neighbouring bins joined until each expects at least five counts.
    let chi2 = 0, groups = 0, sumN = 0, sumMu = 0; for (let i = 0; i < bins; i++) { sumN += counts[i]; sumMu += now.mu[i]; if (sumMu >= 5) { chi2 += (sumN - sumMu) ** 2 / sumMu; groups++; sumN = sumMu = 0; } }
    return {peaks: starts.map((p, i) => ({x: v[2 * i + 1], ex: err(2 * i + 1), n: v[2 * i], en: err(2 * i), w: p.w * (freeWidth ? v[2 * m] : 1)})), scale: freeWidth ? v[2 * m] : 1, escale: freeWidth ? err(2 * m) : null, background: background ? v[G] : 0, ebackground: background ? err(G) : null, mu: Array.from(now.mu), deviance: now.deviance, chi2, ndf: Math.max(0, groups - k), bic: now.deviance + k * Math.log(Math.max(2, total)), converged, determined: !!cov, total};
  }
  // Number of peaks chosen by the data: one is added while the Bayesian information criterion improves by more than 6.
  function findPeaks({lo, bw, counts, width, freeWidth = false, tail = 0, background = false, most = 24}) {
    const total = counts.reduce((a, b) => a + b, 0), half = Math.max(0, Math.round(width / bw / 2)), at = i => lo + (i + 0.5) * bw;
    const best = mu => { let top = -Infinity, where = 0; for (let i = 0; i < counts.length; i++) { let n = 0, e = 0; for (let j = Math.max(0, i - half); j <= Math.min(counts.length - 1, i + half); j++) { n += counts[j]; e += mu ? mu[j] : 0; } const v = (n - e) / Math.sqrt(Math.max(1, e)); if (v > top) { top = v; where = i; } } return where; };
    if (total < 3) return null;
    let fit = fitPeaks({lo, bw, counts, freeWidth, tail, background, starts: [{x: at(best(null)), n: total, w: width}]});
    while (fit && fit.peaks.length < most) {
      const old = fit.peaks.map(p => ({x: p.x, n: Math.max(1, p.n), w: width})), extra = at(best(fit.mu)), tries = [[...old, {x: extra, n: Math.max(3, total / (4 * old.length)), w: width}]];
      const near = old.reduce((a, p, i) => (Math.abs(p.x - extra) < Math.abs(old[a].x - extra) ? i : a), 0), split = old[near];
      tries.push([...old.filter((_, i) => i !== near), {...split, x: split.x - 0.35 * width, n: split.n / 2}, {...split, x: split.x + 0.35 * width, n: split.n / 2}]);
      const next = tries.map(starts => fitPeaks({lo, bw, counts, freeWidth, tail, background, starts})).filter(f => f && f.determined && f.peaks.every(p => p.en !== null && p.n > p.en)).sort((a, b) => a.bic - b.bic)[0];
      if (!next || next.bic > fit.bic - 6) break;
      fit = next;
    }
    return fit && {...fit, peaks: fit.peaks.sort((a, b) => a.x - b.x)};
  }
  const peakOverlap = separation => erfc(Math.abs(separation) * 2.354820045 / (2 * Math.SQRT2)); // shared area of two equal Gaussians, separation in FWHM
  // One ion beside the ion of interest (m/q = mzRef). `criterion` is the separation asked for, in FWHM.
  function mrIon(inst, mzRef, mz, criterion = 1) {
    const s = Math.sqrt(mz / mzRef), d = Math.abs(s - 1), at = n => inst.offset + s * (inst.through + n * inst.lap);
    // The exit mirror opens half a lap before the ion of interest leaves; every other ion leaves at its next passage.
    const open = inst.total - inst.lap / 2, laps = Math.max(0, Math.ceil(((open - inst.offset) / s - inst.through) / inst.lap - 1e-9));
    const tof = at(laps), dT = laps === inst.laps ? (s - 1) * inst.flight : tof - inst.total, own = Math.hypot(inst.base, laps * inst.perLap), resolving = inst.fromWidth ? (tof - inst.offset) / (2 * own) : inst.resolving; // own: width after the laps this ion really makes
    const width = inst.fromWidth ? own : (tof - inst.offset) / (2 * resolving), separation = Math.abs(dT) / ((inst.fwhm + width) / 2);
    // Shortest flight with both ions on the same lap: d (through + n lap) = criterion * hypot(w0, n growth)
    const w0 = inst.fromWidth ? inst.base : inst.base * (1 + s) / 2, k = criterion, A = (d * inst.lap) ** 2 - (k * inst.perLap) ** 2, B = d * d * inst.through * inst.lap, c = (d * inst.through) ** 2 - (k * w0) ** 2;
    let n = Infinity;
    if (d > 0) { if (c >= 0) n = 0; else { const disc = B * B - A * c, x = A === 0 ? -c / (2 * B) : disc >= 0 ? (-B + Math.sqrt(disc)) / A : NaN; if (x >= 0) n = x; } }
    const minLaps = Number.isFinite(n) ? Math.ceil(n - 1e-9) : Infinity;
    const minTof = c >= 0 && d > 0 ? inst.offset + k * w0 / d : inst.offset + inst.through + n * inst.lap;
    return {tof, dT, width, resolving, lap: inst.lap * s, offset: inst.offset, laps, lapDifference: (inst.flight / s - inst.through) / inst.lap - inst.laps,
      separation, overlap: peakOverlap(separation), separated: separation >= criterion - 1e-9, minLaps, minTof};
  }
  // Penning trap, one rectangular quadrupole pulse: FWHM of the resonance = 0.8 / T, so R = nu T / 0.8.
  const ptResolving = (nu, seconds) => nu * seconds / 0.8, ptTime = (nu, resolving) => 0.8 * resolving / nu;

  // ---- plan of a mass measurement ---------------------------------------------------------------------------
  const survival = (seconds, life) => (life > 0 && Number.isFinite(life) ? Math.pow(2, -seconds / life) : 1);
  // Relative mass uncertainty of ONE detected ion after `seconds` of measuring time; n ions give 1/sqrt(n) of it.
  //   mr   Gaussian peak: 1 / (2.355 R)
  //   icr  c / (nu T): c = 1.14 s/D for one pulse scanned over +-2/T (s: spread of the flight times, D: depth of the resonance); 0.9 is a start value without a source
  //   pi   two spots with half of the ions each: 2 sigma / (2 pi r nu T), blur = sigma / r
  function oneIon(method, seconds, {inst, nu, c = 0.9, blur = 0.06}) {
    if (method === 'mr') return 1 / (2.354820045 * mrResolvingAt(inst, Math.max(0, (seconds * 1e6 - inst.offset - inst.through) / inst.lap)));
    return method === 'icr' ? c / (nu * seconds) : 2 * blur / (2 * Math.PI * nu * seconds);
  }
  // Ions seen per cycle. They are collected during the whole cycle (dead time + measuring time) and may decay while waiting,
  // at most `most` are let in, they decay during the measurement, and the fraction `eff` of the rest is detected.
  // `load`: unwanted ions in the trap for every ion of interest; they use up part of the limit.
  function ionsPerCycle(seconds, {rate, eff, dead, most, life, load = 0}) {
    const cycle = dead + seconds, k = life > 0 && Number.isFinite(life) ? Math.LN2 / life : 0, got = k * cycle > 1e-9 ? rate * -Math.expm1(-k * cycle) / k : rate * cycle;
    return {cycle, detected: Math.min(most / (1 + load), got) * survival(seconds, life) * eff, limited: got * (1 + load) > most};
  }
  // mass in keV, want in keV, times in s. Returns the ions needed and the beam time; `after` = uncertainty (keV) reached in that many seconds of beam.
  // share: part of the cycles used for the reference ion, which gives refIons detected ions per cycle (0: the reference is not counted);
  // syst: relative systematic uncertainty; for the MR-TOF systMr (relative) and floorMr (keV, the least value) replace it when given.
  // spread = 1/n of the ion + 1/n of the reference, per cycle. got(t): ions of interest detected in t; stat(t): statistics alone.
  function measurementPlan(method, seconds, o) {
    const share = o.share || 0, one = oneIon(method, seconds, o) * o.mass, c = ionsPerCycle(seconds, o), sys = method === 'mr' && o.systMr !== undefined ? Math.max(o.systMr * o.mass, o.floorMr || 0) : (o.syst || 0) * o.mass, own = c.detected * (1 - share);
    const spread = own > 0 ? 1 / own + (share > 0 ? 1 / (o.refIons * share) : 0) : Infinity, room = o.want ** 2 - sys ** 2, first = own > 0 ? c.cycle / own : Infinity;
    const beam = room > 0 && own > 0 ? Math.max(first, one * one * spread * c.cycle / room) : Infinity;
    return {seconds, one, ...c, sys, spread, first, left: survival(seconds, o.life), ions: beam / first || Infinity, beam, got: t => own * t / c.cycle, stat: t => (own > 0 ? one * Math.sqrt(spread * c.cycle / t) : Infinity), after: t => (own > 0 ? Math.hypot(one * Math.sqrt(spread * c.cycle / t), sys) : Infinity)};
  }
  // Share of the cycles for the reference ion that gives the smallest uncertainty: minimum of 1/(n(1-f)) + 1/(r f).
  const bestShare = (detected, refIons) => 1 / (1 + Math.sqrt(refIons / detected));
  // Smallest number of ions per second that reaches the wanted uncertainty within `beam` seconds; Infinity if no rate does.
  function lowestRate(method, seconds, o, beam) {
    const need = r => measurementPlan(method, seconds, {...o, rate: r}).beam; let a = -40, b = 40; if (!(need(Math.exp(b)) <= beam)) return Infinity;
    for (let i = 0; i < 80; i++) { const x = (a + b) / 2; if (need(Math.exp(x)) <= beam) b = x; else a = x; } return Math.exp(b);
  }
  // Shortest time from `lo` to `hi` from which on all wanted ions are apart (`ok`), on a logarithmic grid with bisection at the end.
  function timeApart(ok, lo, hi, n = 400) {
    const at = i => lo * (hi / lo) ** (i / n); let last = n; if (!ok(hi)) return Infinity; while (last > 0 && ok(at(last - 1))) last--; if (!last) return lo;
    let a = at(last - 1), b = at(last); for (let i = 0; i < 40; i++) { const x = (a + b) / 2; if (ok(x)) b = x; else a = x; } return b;
  }
  // Measuring time with the smallest uncertainty for a fixed beam time (golden section on the logarithm; `edge`: the longest time allowed is the best).
  function bestTime(method, o, lo, hi) {
    const f = x => { const p = measurementPlan(method, Math.exp(x), o); return Math.log(p.one) + Math.log(p.spread * p.cycle) / 2; }, g = (Math.sqrt(5) - 1) / 2;
    let a = Math.log(lo), b = Math.log(hi); { let best = 0, top = Infinity; const n = 200, at = i => a + (b - a) * i / n; for (let i = 0; i <= n; i++) { const v = f(at(i)); if (v < top) { top = v; best = i; } } const l = at(Math.max(0, best - 1)), r = at(Math.min(n, best + 1)); a = l; b = r; }
    for (let i = 0; i < 60; i++) { const x = b - g * (b - a), y = a + g * (b - a); if (f(x) < f(y)) b = y; else a = x; }
    const seconds = Math.exp((a + b) / 2); return {seconds, edge: seconds > hi * 0.995};
  }

  // Penning-trap signals. TOF-ICR: energy conversion by one rectangular excitation pulse (π pulse at resonance) and the mean flight time of the
  // teaching model used by the trap tools (physics.js); PI-ICR: time until two spots are k widths apart, for spot width / radius = blur.
  function icrConversion(detuning, T) { const d = 2 * Math.PI * detuning, g = Math.PI / (2 * T), o = Math.hypot(2 * g, d); return (2 * g / o) ** 2 * Math.sin(o * T / 2) ** 2; }
  const icrTof = F => 62 + 193 / Math.sqrt(1 + 1.876 * F), icrMean = F => 0.92 * icrTof(F) + 0.08 * 255, icrSquare = F => 0.92 * (icrTof(F) ** 2 + 49) + 0.08 * (255 ** 2 + 81);
  const phaseTime = (dnu, blur, k = 1) => (dnu > 0 ? k * 2.354820045 * blur / (2 * Math.PI * dnu) : Infinity);
  return {survival, oneIon, ionsPerCycle, measurementPlan, bestTime, bestShare, lowestRate, timeApart, parseIon, lifeSeconds, fitPeaks, findPeaks, peakShape, countSpectrum, icrConversion, icrMean, icrSquare, phaseTime, erfc, mrInstrument, mrResolvingAt, mrIon, peakOverlap, ptResolving, ptTime, U_KEV, ELECTRON_U, nuclides, ionMz, cyclotronHz, ligandSpecies, ligandSets, contaminants, targetIon, MOLECULES, moleculeSet, libraryIons, elementByText, parseNuclide, parseFormula, ionSeries, ionTotal, ionGroups, isoelectronic, parseOx, formulas, atomCounts, formulaKey, COMPOUNDS, COMPOUND_NAMES, compoundName, knownCompounds, balancedFormulas, seriesMarkers:[[6,"57–71"],[7,"89–103"]],RAMP, NUMERIC, SCORE, createModel, groupOf, periodOf, label, definition, groupLabel, stateLabel, originLabel, originDesc, displayName,
    unitFor, value, formatNumber, formatValue, rampColor, textColor, originGradient, heatScale, cellStyle, legendCounts, searchIsotope, search, trend, niceTicks,
    makeRng, createFindGame, createOriginGame, knownBy, timelineYears, compareRows, bondClass, LAYOUT, rowOffset, tableLayout, CSV_HEADER, csvRows, colourInfo, toCsv, scatter, neighbor, DATA_COLUMNS, dataRows, sortRows, subshells, orbitalFill, electronCount, countryLabel, countryText, countryCounts, CELL_EXTRAS, cellText, fitFont, CELL_TEXT, visualBox, cellLayout, legendItems, layoutChips, wrapText, csvComments};
});
