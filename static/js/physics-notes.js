/* Physics notes of the Bonding and Contaminants tabs: idea, derivation step by step, symbols with units, limits, calculator.
   Formulas and calculators are here; the words of each language are in data/physics-notes-<language>.json. */
(() => {
  "use strict";
  const h = (tag, attrs = {}, ...kids) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else if (v !== null && v !== false && v !== undefined) el.setAttribute(k, v === true ? "" : v); el.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false)); return el; };
  const ML = "http://www.w3.org/1998/Math/MathML", COMMA = {fi: 1, de: 1, fr: 1};
  // ---- small formula language: letters, numbers, _{} ^{} \frac{}{} \sqrt{} \t{upright text}; everything else is an operator ----
  function math(src, lang) {
    let i = 0; const el = (tag, ...kids) => { const x = document.createElementNS(ML, tag); x.append(...kids); return x; };
    const text = () => { let out = ""; i++; while (src[i] !== "}") out += src[i++]; i++; return out; };
    const group = () => { if (src[i] !== "{") return atom(); i++; const row = list("}"); i++; return row; };
    function atom() {
      if (src.startsWith("\\frac", i)) { i += 5; const a = group(), b = group(); return el("mfrac", a, b); }
      if (src.startsWith("\\sqrt", i)) { i += 5; return el("msqrt", group()); }
      if (src.startsWith("\\t{", i)) { i += 2; return el("mtext", text().replace(/^ | $/g, "\u00a0")); }
      if (src[i] === "{") return group();
      const num = /^\d+(?:\.\d+)?/.exec(src.slice(i)); if (num) { i += num[0].length; return el("mn", COMMA[lang] ? num[0].replace(".", ",") : num[0]); }
      const c = src[i++]; if (/[\p{L}]/u.test(c)) return el("mi", c); const o = el("mo", c === "-" ? "−" : c); if ("()|".includes(c)) { o.setAttribute("stretchy", "false"); o.setAttribute("lspace", "0"); o.setAttribute("rspace", "0"); } return o;
    }
    function list(end) {
      const row = el("mrow");
      while (i < src.length && src[i] !== end) {
        if (src[i] === " ") { i++; continue; }
        const base = atom(); let sub = null, sup = null;
        while (src[i] === "_" || src[i] === "^") { const down = src[i++] === "_", x = group(); if (down) sub = x; else sup = x; }
        row.append(sub && sup ? el("msubsup", base, sub, sup) : sub ? el("msub", base, sub) : sup ? el("msup", base, sup) : base);
      }
      return row;
    }
    const m = el("math", list("")); m.setAttribute("displaystyle", "true"); return m;
  }
  // ---- symbols: [formula, unit] ----
  const SYM = {IA: ["I_A", "eV"], EB: ["E_B", "eV"], r: ["r", "Å"], rc: ["r_c", "Å"], rho: ["C, ρ", "eV, Å"], chi: ["χ", ""], D: ["D", "eV"], fi: ["f", ""], xy: ["x, y", ""], ab: ["a, b", ""], gcd: ["\\t{gcd}", ""], PA: ["P(A)", ""], p12: ["p_1, p_2", ""], ZN: ["Z, N", ""], MHn: ["M_H, m_n", "MeV"],
    B: ["B", "MeV"], M: ["M", "u"], q: ["q", ""], me: ["m_e", "u"], IS: ["ΣI", "eV"], R: ["R", ""], dm: ["Δm", "u"], U: ["U", "V"], v: ["v", "m/s"], L: ["L", "m"], t: ["t", "µs"], td: ["t_d", "µs"], t0: ["t_0", "µs"], T: ["T", "µs"], N: ["N", ""], dt0: ["Δt_0", "ns"], dt: ["δt", "ps"], Dt: ["Δt", "ns"], Rm: ["R_{\\t{max}}", ""],
    Bf: ["B", "T"], nc: ["ν_c", "Hz"], npm: ["ν_+, ν_-", "Hz"], nz: ["ν_z", "Hz"], Tex: ["T_{\\t{ex}}", "s"], sr: ["σ, r", "mm"], ta: ["t_{\\t{acc}}", "s"], al: ["α", "cm³"], mu: ["μ", "g"], kL: ["k_L", "cm³/s"], K: ["K", ""], x: ["x", ""], p: ["p", "Pa"], kB: ["k_B, ϑ", "J/K, K"], n: ["n", "cm⁻³"], ft: ["f", ""],
    El: ["E_{\\t{lab}}", "eV"], Ec: ["E_{\\t{cm}}", "eV"], mig: ["m_i, m_G", "u"], I2: ["I_2(M)", "eV"], IG: ["I(G)", "eV"], dE: ["ΔE", "eV"], rx: ["r_x", "Å"], fs: ["f", ""], dc: ["Δm", "keV"], s: ["σ_m", "keV"], Ni: ["n", ""], k: ["k", ""],
    lam: ["λ", "1/s"], hl: ["T_{1/2}", "s"], s1: ["σ_1", "keV"], sw: ["σ_{\\t{want}}", "keV"], cc: ["c", ""], eps: ["ε", ""], rin: ["r_{in}", "1/s"], tcyc: ["n_{\\t{cyc}}, t_{\\t{cyc}}", ", s"], tb: ["t_{\\t{best}}", "s"], sab: ["σ_{ab}", "keV"]};
  const NOTES = [
    {id: "bond", tab: "bond", f: ["ΔE = I_A - E_B", "E_C = -\\frac{14.4 \\t{ eV Å}}{r}", "r_c = \\frac{14.4 \\t{ eV Å}}{I_A - E_B}", "V(r) = I_A - E_B - \\frac{14.4}{r} + C e^{-r/ρ}"], sym: ["IA", "EB", "r", "rc", "rho", "D"], calc: "transfer"},
    {id: "chi", tab: "bond", f: ["Δ = D_{AB} - \\frac{D_{AA} + D_{BB}}{2}", "|χ_A - χ_B| = \\sqrt{Δ/\\t{eV}}", "f = 1 - e^{-(χ_A - χ_B)^2/4}"], sym: ["chi", "D", "fi"], calc: "chi"},
    {id: "form", tab: "bond", f: ["x a = y b", "x = \\frac{b}{\\t{gcd}(a, b)} ,  y = \\frac{a}{\\t{gcd}(a, b)}"], sym: ["xy", "ab", "gcd"], calc: "valence"},
    {id: "iso", tab: "bond", f: ["P(A) = \\t{Σ}_a p_1(a) p_2(A - a)", "P(k) = \\frac{n!}{k! (n-k)!} p^k (1-p)^{n-k}", "0.758^2 : 2·0.758·0.242 : 0.242^2 = 57 : 37 : 6"], sym: ["PA", "p12"], calc: "pattern"},
    {id: "mass", tab: "contam", f: ["M c^2 = Z M_H c^2 + N m_n c^2 - B", "\\frac{m}{q} = \\frac{M - q m_e + ΣI/c^2}{q}", "R = \\frac{m}{Δm}", "1 \\t{ ppm} = 10^{-6} · A · 931494 \\t{ keV}"], sym: ["ZN", "MHn", "B", "M", "q", "me", "IS", "R", "dm"], calc: "resolve"},
    {id: "mr", tab: "contam", f: ["q U = \\frac{1}{2} m v^2", "t = \\frac{L}{v} = L \\sqrt{\\frac{m}{2 q U}}", "t = t_d + t_0 + N T", "Δt = \\sqrt{Δt_0^2 + (N δt)^2}", "R = \\frac{m}{Δm} = \\frac{t - t_d}{2 Δt}", "R_{\\t{max}} = \\frac{T}{2 δt}"], sym: ["U", "v", "L", "t", "td", "t0", "T", "N", "dt0", "dt", "Dt", "R", "Rm"], calc: "laps"},
    {id: "pt", tab: "contam", f: ["q v B = \\frac{m v^2}{r} ⇒ ν_c = \\frac{q B}{2π m}", "ν_{±} = \\frac{ν_c}{2} ± \\sqrt{\\frac{ν_c^2}{4} - \\frac{ν_z^2}{2}}", "ν_c = ν_+ + ν_-", "Δν = \\frac{0.8}{T_{\\t{ex}}} ⇒ R = \\frac{ν_c T_{\\t{ex}}}{0.8}", "Δν = \\frac{2.355 σ}{2π r t_{\\t{acc}}}"], sym: ["Bf", "nc", "npm", "nz", "Tex", "sr", "ta", "R"], calc: "penning"},
    {id: "gas", tab: "contam", f: ["V(r) = -\\frac{α e^2}{2 r^4}", "k_L = 2π e \\sqrt{\\frac{α}{μ}}", "k = K k_L", "n = \\frac{x p}{k_B ϑ}", "f = e^{-k n t}"], sym: ["al", "r", "mu", "kL", "K", "x", "p", "kB", "n", "ft"], calc: "gas"},
    {id: "cid", tab: "contam", f: ["\\t{MO}^+ + G → M^+ + O + G", "E_{\\t{cm}} = E_{\\t{lab}} - \\frac{(m_i v)^2}{2(m_i + m_G)} = E_{\\t{lab}} \\frac{m_G}{m_i + m_G}", "E_{\\t{lab}} > D \\frac{m_i + m_G}{m_G}", "I(M) < I(O)"], sym: ["El", "Ec", "mig", "v", "D"], calc: "cid"},
    {id: "two", tab: "contam", f: ["M^{2+} + G → M^+ + G^+", "ΔE = I_2(M) - I(G)", "r_x = \\frac{14.4 \\t{ eV Å}}{ΔE}", "\\frac{m}{q} ≈ \\frac{A}{2}"], sym: ["I2", "IG", "dE", "rx"], calc: "two"},
    {id: "clean", tab: "contam", f: ["N ≥ \\frac{2 k R Δt_0 - t_0}{T}", "E_{\\t{cm}} > D", "Δν ≈ \\frac{1}{T_{\\t{ex}}}", "f = e^{-k n t}", ""], sym: ["N", "k", "R", "dt0", "t0", "T", "Ec", "D", "Tex"], calc: null},
    {id: "hidden", tab: "contam", f: ["δm = f · Δm", "σ_m = \\frac{m}{2.355 R \\sqrt{n}}", "f > \\frac{σ_m}{Δm}"], sym: ["fs", "dc", "s", "R", "Ni"], calc: "hidden"},
    {id: "plan", tab: "contam", f: ["N(t) = N_0 e^{-λ t} \\t{ , } λ = \\frac{0.693}{T_{1/2}}", "σ_1 = \\frac{m}{2.355 R} \\t{ , } σ_1 = \\frac{c m}{ν_c T_{\\t{ex}}} \\t{ , } σ_1 = \\frac{2 σ m}{2π r ν_c t_{\\t{acc}}}", "n = \\frac{σ_1^2}{σ_{\\t{want}}^2}", "n_{\\t{cyc}} = ε \\frac{r_{in} (1 - e^{-λ t_{\\t{cyc}}})}{λ} e^{-λ t}", "t_{\\t{best}} = \\frac{1.45}{λ} = 2.1 T_{1/2}", "t_{\\t{best}} = \\frac{1}{λ} = 1.44 T_{1/2}", "σ_{ab} = \\sqrt{σ_a^2 + σ_b^2}"], sym: ["lam", "hl", "s1", "sw", "Ni", "cc", "nc", "Tex", "ta", "sr", "eps", "rin", "tcyc", "tb", "sab"], calc: null}
  ];
  // Capturing molecules: mass (u), polarizability (1e-24 cm³), dipole moment (debye), first ionization energy (eV); NIST CCCBDB and G2/97 values.
  const GAS = {H2O: [18.0106, 1.501, 1.85, 12.62], O2: [31.9898, 1.562, 0, 12.07], N2: [28.0061, 1.71, 0, 15.58], CH4: [16.0313, 2.448, 0, 12.64]}, NOBLE = {He: [4.0026, 24.58739], Ne: [19.9924, 21.56454], Ar: [39.9624, 15.75961], Kr: [83.9115, 13.99961], Xe: [131.9042, 12.12984]}, COULOMB = 14.39964, U_KEV = 931494.1;
  const F = { // the functions behind the calculators, also used by the tests
    transfer: (ie, ea) => ({cost: ie - ea, cross: ie > ea ? COULOMB / (ie - ea) : Infinity}),
    ionic: d => 1 - Math.exp(-d * d / 4),
    ratio: (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x), d = g(a, b); return [b / d, a / d]; },
    pattern: lists => lists.reduce((acc, iso) => { const out = new Map(); for (const [a, p] of acc) for (const [b, w] of iso) out.set(a + b, (out.get(a + b) || 0) + p * w); return out; }, new Map([[0, 1]])),
    capture(mi, gas, kelvin) { const [mg, a, d] = GAS[gas], mu = mi * mg / (mi + mg) * 1.66053907e-24, L = 2 * Math.PI * 4.80320471e-10 * Math.sqrt(a * 1e-24 / mu), x = d * 1e-18 / Math.sqrt(2 * a * 1e-24 * 1.380649e-16 * kelvin); return {langevin: L, rate: L * (!d ? 1 : x >= 2 ? 0.4767 * x + 0.62 : (x + 0.509) ** 2 / 10.526 + 0.9754)}; },
    density: (mbar, kelvin) => mbar * 100 / (1.380649e-23 * kelvin) * 1e-6,
    centre: (lab, mi, mg) => lab * mg / (mi + mg),
    penning(mz, B, nz, T) { const nc = 1.602176634e-19 * B / (2 * Math.PI * mz * 1.66053907e-27), d = nc * nc / 4 - nz * nz / 2; return {nc, plus: d > 0 ? nc / 2 + Math.sqrt(d) : NaN, minus: d > 0 ? nc / 2 - Math.sqrt(d) : NaN, width: 0.8 / T, R: nc * T / 0.8}; },
    laps: (R, k, w0, t0, T) => Math.max(0, Math.ceil((2 * k * R * w0 / 1000 - t0) / T)),
    sigma: (A, R, n) => A * U_KEV / (2.355 * R * Math.sqrt(n))
  };
  function mount(box, {tab, lang, title, model, ion, core, state, data}) {
    const url = data.replace(/periodic-table\.json/, `physics-notes-${lang}.json`), nf = (v, d = 4) => (Number.isFinite(v) ? core.formatNumber(v, lang, d) : "—");
    const sci = v => { if (!(Math.abs(v) >= 1e6 || (v !== 0 && Math.abs(v) < 1e-3))) return nf(v); const e = Math.floor(Math.log10(Math.abs(v))), s = String(e).replace("-", "⁻").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]); return `${nf(v / 10 ** e, 3)}·10${s}`; };
    return fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(X => {
      const W = X.w, els = model.elements, name = e => `${e.z} · ${e.sym}`;
      const inst = () => core.mrInstrument({total: state.tof, lap: state.lap, offset: state.t0, outside: state.out ?? null, width: state.width, resolving: state.rmr, fromWidth: state.mrCalc, perLap: state.grow * 1e-6});
      // values of the MR-TOF settings of this page for the symbol table
      const now = {t: i => i.total, td: i => i.offset, t0: i => i.through, T: i => i.lap, N: i => i.laps, dt0: i => i.base * 1000, dt: i => i.perLap * 1e6, Dt: i => i.fwhm * 1000, R: i => Math.round(i.resolving), Rm: i => (Number.isFinite(i.limit) ? Math.round(i.limit) : "∞")};
      const ie = (sym, k) => { const all = ion(), list = all && all.series && all.series[sym]; return list && list[k - 1] !== undefined ? list[k - 1] : undefined; };
      const CALC = {
        transfer: [["el", "a", "Na"], ["el", "b", "Cl"], v => { const i = model.bySym[v.a].ie ?? ie(v.a, 1), e = model.bySym[v.b].ea; if (i === undefined || i === null || e === undefined || e === null) return [[W.nodata, ""]]; const x = F.transfer(i, e); return [[W.cost, `${nf(i)} − ${nf(e)} = ${nf(x.cost)} eV`], [W.cross, x.cross < 100 ? `14.4 / ${nf(x.cost)} = ${nf(x.cross, 3)} Å` : "—"]]; }],
        chi: [["el", "a", "Sn"], ["el", "b", "O"], v => { const a = model.bySym[v.a].chi, b = model.bySym[v.b].chi; if (a === null || b === null || a === undefined || b === undefined) return [[W.nodata, ""]]; const d = Math.abs(a - b); return [["Δχ", `|${nf(a)} − ${nf(b)}| = ${nf(d)}`], [W.ionic, nf(F.ionic(d) * 100, 3) + " %"], [W.kind, d < 0.4 ? W.nonpolar : d <= 1.7 ? W.polar : W.ionicb]]; }],
        valence: [["num", "a", 4, 1, 8, 1], ["num", "b", 2, 1, 4, 1], v => { const [x, y] = F.ratio(v.a, v.b); return [[W.formula, h("span", {}, "A", x > 1 ? h("sub", {}, x) : null, "B", y > 1 ? h("sub", {}, y) : null)], [W.check, `${x} × ${v.a} = ${y} × ${v.b}`]]; }],
        pattern: [["text", "formula", "SnO"], v => { const parts = core.parseFormula(model, v.formula); if (!parts || !parts.length || parts.reduce((t, p) => t + p.n, 0) > 24) return [[W.nodata, ""]]; const lists = parts.flatMap(p => { const iso = model.bySym[p.sym].iso || [], typed = new RegExp(p.a + p.sym).test(v.formula); return Array(p.n).fill(typed ? [[p.a, 1]] : iso.map(i => [i.a, i.pct / 100])); }), out = [...F.pattern(lists)].sort((a, b) => a[0] - b[0]), top = Math.max(...out.map(x => x[1])), show = out.filter(x => x[1] > top * 1e-3);
          return [["", h("div", {class: "zg-iso", role: "img", "aria-label": show.map(x => `${x[0]}: ${nf(x[1] * 100, 3)} %`).join(", ")}, show.map(([a, p]) => h("span", {}, h("small", {}, nf(p / top * 100, 3)), h("i", {style: `height:${Math.max(1, p / top * 90)}px`}), h("b", {}, a))))]]; }],
        resolve: [["num", "A", state.a, 1, 400, 1], ["num", "dmkev", 1000, 0.001, 1e7], v => { const m = v.A * U_KEV; return [[W.rneed, Math.round(m / v.dmkev).toLocaleString(lang)], [W.ppm, nf(v.dmkev / m * 1e6) + " ppm"]]; }],
        laps: [["num", "rneed", 100000, 1, 1e8], ["num", "k", 1, 0.1, 10], ["num", "w0", 20, 0.001, 1e5], ["num", "lap", state.lap, 0.1, 1e4], v => { const n = F.laps(v.rneed, v.k, v.w0, 0, v.lap); return [[W.lapsn, n.toLocaleString(lang)], [W.tof, nf(n * v.lap / 1000) + " ms"]]; }],
        penning: [["num", "mz", state.a / state.q, 1, 1000], ["num", "field", state.b, 0.1, 30], ["num", "axial", 44000, 0, 1e7], ["num", "tex", 1000, 0.1, 1e6], v => { const x = F.penning(v.mz, v.field, v.axial, v.tex / 1000); return [["ν_c", nf(x.nc, 9) + " Hz"], ["ν₊", nf(x.plus, 9) + " Hz"], ["ν₋", nf(x.minus, 6) + " Hz"], ["Δν", nf(x.width) + " Hz"], ["R", Math.round(x.R).toLocaleString(lang)]]; }],
        gas: [["pick", "gas", "H2O", Object.keys(GAS)], ["num", "mion", state.a, 1, 400], ["num", "mbar", 100, 1e-9, 1e4], ["num", "ppb", 1, 0, 1e9], ["num", "kelvin", 300, 4, 2000], ["num", "ms", 100, 0, 1e7], v => { const c = F.capture(v.mion, v.gas, v.kelvin), n = F.density(v.mbar, v.kelvin) * v.ppb * 1e-9, rate = c.rate * n; return [["k_L", sci(c.langevin) + " cm³/s"], ["k", sci(c.rate) + " cm³/s"], ["n", sci(n) + " cm⁻³"], [W.persec, sci(rate)], [W.left, nf(100 * Math.exp(-rate * v.ms / 1000), 3) + " %"]]; }],
        cid: [["num", "mion", state.a + 16, 1, 1000], ["num", "elab", 100, 0, 1e5], ["num", "bond", 5, 0.01, 20], v => [["He", 4.0026], ["Ne", 19.9924], ["N₂", 28.0061], ["Ar", 39.9624], ["Kr", 83.9115], ["Xe", 131.9042]].map(([g, mg]) => { const e = F.centre(v.elab, v.mion, mg); return [g, `E_cm = ${nf(e, 3)} eV ${e > v.bond ? "✓ " + W.breaks : "✗ " + W.holds} · E_lab > ${nf(v.bond * (v.mion + mg) / mg, 3)} eV`]; })],
        two: [["el", "a", (state.z && model.byZ[state.z] || {sym: "Sn"}).sym], v => { const i2 = ie(v.a, 2); if (i2 === undefined) return [[W.nodata, ""]]; return [["I₂", nf(i2) + " eV"], ...[...Object.entries(NOBLE).map(([g, x]) => [g, x[1]]), ["N₂", 15.58], ["CH₄", 12.64], ["H₂O", 12.62], ["O₂", 12.07]].map(([g, i]) => [g, i2 > i ? `${W.takes} · ΔE = ${nf(i2 - i, 3)} eV · r_x = ${nf(COULOMB / (i2 - i), 3)} Å` : W.survives])]; }],
        hidden: [["num", "A", state.a, 1, 400, 1], ["num", "rneed", 100000, 1, 1e9], ["num", "ions", 10000, 1, 1e12], ["num", "share", 1, 0, 100], ["num", "dmkev", 3000, 0, 1e7], v => { const s = F.sigma(v.A, v.rneed, v.ions), d = v.share / 100 * v.dmkev; return [[W.shift, nf(d) + " keV"], [W.stat, nf(s, 3) + " keV"], [W.result, d > s ? "⚠ " + W.wrong : "✓ " + W.fine]]; }]
      };
      // Plain text such as T_ex or r_x is shown with a real subscript.
      const rich = t => typeof t !== "string" ? t : t.split(/([A-Za-zν]_[A-Za-z]{1,3})/).map((x, i) => i % 2 ? [x[0], h("sub", {}, x.slice(2))] : x).flat();
      function calculator(id) {
        const def = CALC[id], run = def.at(-1), v = {}, out = h("dl", {class: "zg-notes-out", "aria-live": "polite"});
        const go = () => out.replaceChildren(...run(v).flatMap(([a, b]) => [h("dt", {}, rich(a)), h("dd", {}, rich(b))]));
        const inputs = def.slice(0, -1).map(([kind, key, start, lo, hi, step]) => {
          v[key] = start; let el;
          if (kind === "num") el = h("input", {type: "number", value: start, min: lo, max: hi, step: step || "any", "data-calc": key, oninput: ev => { const x = Number(ev.target.value); if (ev.target.value !== "" && x >= lo && x <= hi && (step !== 1 || Number.isInteger(x))) { v[key] = x; ev.target.removeAttribute("aria-invalid"); go(); } else ev.target.setAttribute("aria-invalid", "true"); }});
          else if (kind === "text") el = h("input", {type: "text", value: start, "data-calc": key, oninput: ev => { v[key] = ev.target.value; go(); }});
          else { el = h("select", {"data-calc": key, onchange: ev => { v[key] = ev.target.value; go(); }}, (kind === "el" ? els.map(e => [e.sym, name(e)]) : lo.map(g => [g, g.replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d])])).map(([a, b]) => h("option", {value: a, selected: a === start}, b))); }
          return h("label", {class: "pt-field"}, W[id + "_" + key] || W["in_" + key], el);
        });
        go(); return h("div", {class: "zg-notes-calc"}, h("strong", {}, "🧮 " + W.try), h("div", {class: "pt-bar-row"}, inputs), out);
      }
      const chosen = NOTES.filter(n => n.tab === tab), folds = new Map();
      const table = n => { let i = null; try { i = n.id === "mr" ? inst() : null; } catch (_) { /* impossible settings: no values */ }
        return h("div", {class: "zg-notes-scroll"}, h("table", {class: "pt-table"}, h("thead", {}, h("tr", {}, h("th", {}, W.symbol), h("th", {}, W.meaning), h("th", {}, W.unit), i ? h("th", {}, W.now) : null)), h("tbody", {}, n.sym.map(k => h("tr", {}, h("td", {}, (() => { const x = math(SYM[k][0], lang); x.removeAttribute("displaystyle"); return x; })()), h("td", {}, X.sym[k]), h("td", {}, SYM[k][1] || "–"), i ? h("td", {}, now[k] ? (typeof now[k](i) === "number" ? now[k](i).toLocaleString(lang, {maximumSignificantDigits: 9}) : now[k](i)) : "") : null))))); };
      const body = n => { const x = X.notes[n.id]; return [h("p", {}, rich(x.i)), h("ol", {class: "zg-notes-steps"}, x.s.map((text, i) => h("li", {}, rich(text), n.f[i] ? h("div", {class: "zg-notes-eq"}, math(n.f[i], lang)) : null))), h("p", {class: "zg-notes-limit"}, h("strong", {}, W.limits + " "), rich(x.l)), n.calc ? calculator(n.calc) : null, h("details", {class: "pt-fold", open: n.id === "mr"}, h("summary", {}, W.symbols), table(n))].filter(Boolean); };
      const list = chosen.map(n => { const d = h("details", {class: "pt-fold", "data-note": n.id, ontoggle: () => { if (d.open) d.replaceChildren(d.firstChild, ...body(n)); }}, h("summary", {}, X.notes[n.id].t)); folds.set(n.id, d); return d; });
      if (!document.getElementById("zg-notes-style")) document.head.append(h("style", {id: "zg-notes-style"}, `.zg-notes-eq{overflow-x:auto;padding:.5rem 0 .5rem .7rem;margin:.3rem 0;border-inline-start:4px solid #7d3c98;font-size:1.2rem}.zg-notes-steps li{margin:.45rem 0}.zg-notes-calc{border:1px solid var(--zg-line,#cbd5e1);border-top:5px solid #117a65;border-radius:.8rem;padding:.5rem .8rem;margin:.6rem 0}.zg-notes-out{display:grid;grid-template-columns:auto 1fr;gap:.15rem .8rem;margin:.5rem 0 0}.zg-notes-out dt{font-weight:600}.zg-notes-out dd{margin:0;overflow-wrap:anywhere}.zg-notes-limit{border-inline-start:4px solid #c2510c;padding-inline-start:.6rem}.zg-notes-scroll{overflow-x:auto}.zg-notes-scroll th,.zg-notes-scroll td{text-align:start;white-space:normal}.zg-notes-calc input,.zg-notes-calc select{min-height:36px;font-size:16px;max-width:100%}.zg-notes-calc [aria-invalid]{outline:2px solid #c0392b}.zg-iso{display:flex;gap:3px;align-items:flex-end;overflow-x:auto;grid-column:1/-1}.zg-iso span{display:flex;flex-direction:column;align-items:center;min-width:2.1rem}.zg-iso i{display:block;width:16px;background:#257de0;border-radius:3px 3px 0 0}.zg-iso small,.zg-iso b{font-size:.72rem;font-weight:500}.zg-notes-out dt:empty{display:none}.zg-notes-out dt:empty+dd{grid-column:1/-1}`));
      box.replaceChildren(h("details", {class: "pt-fold zg-notes", open: tab === "bond"}, h("summary", {}, `${title} (${list.length})`), h("p", {class: "zg-small zg-muted"}, W.intro), ...list));
    });
  }
  window.ZGPhysicsNotes = {mount, F, NOTES, SYM, math};
})();
