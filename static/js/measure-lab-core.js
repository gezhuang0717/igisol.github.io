/* From a measurement to a mass: physics and statistics of the "Measure the mass" sub-tab of the ion-trap tools.
   Frequency ratios with a drifting field, time-of-flight calibration, lap numbers, drift correction, ion-number shifts and
   the ladder of phase accumulation times. Pure functions, no page access. Interface: measure-lab.js. */
(root => {
  'use strict';
  const U_KEV = 931494.10372, ME_U = 5.485799090441e-4, E_C = 1.602176634e-19, U_KG = 1.66053906892e-27, FWHM = 2 * Math.sqrt(2 * Math.LN2); // CODATA 2022
  const need = (ok, what) => { if (!ok) throw new RangeError(what); };
  const sum = (a, f = x => x) => a.reduce((s, x, i) => s + f(x, i), 0);
  const random = seed => () => { seed = seed + 0x6D2B79F5 >>> 0; let v = seed; v = Math.imul(v ^ v >>> 15, v | 1); v ^= v + Math.imul(v ^ v >>> 7, v | 61); return ((v ^ v >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const poisson = (m, r) => { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(r))); let k = 0, p = Math.exp(-m), s = p; const x = r(); while (x > s && k < 400) { k++; p *= m / k; s += p; } return k; };
  const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };
  const robustWidth = a => { const m = median(a); return FWHM * 1.4826 * median(a.map(x => Math.abs(x - m))); }; // FWHM of a Gaussian with this median absolute deviation
  // Inverse of a symmetric positive-definite matrix (Gauss–Jordan after scaling to unit diagonal); null when singular.
  function inverse(M) {
    const n = M.length, d = M.map((r, i) => 1 / Math.sqrt(r[i])); if (d.some(x => !Number.isFinite(x))) return null;
    const A = M.map((r, i) => [...r.map((x, j) => x * d[i] * d[j]), ...r.map((_, j) => (i === j ? 1 : 0))]);
    for (let i = 0; i < n; i++) {
      let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
      if (Math.abs(A[p][i]) < 1e-13) return null; [A[i], A[p]] = [A[p], A[i]];
      const v = A[i][i]; for (let j = 0; j < 2 * n; j++) A[i][j] /= v;
      for (let k = 0; k < n; k++) if (k !== i && A[k][i]) { const f = A[k][i]; for (let j = i; j < 2 * n; j++) A[k][j] -= f * A[i][j]; }
    }
    return A.map((r, i) => r.slice(n).map((x, j) => x * d[i] * d[j]));
  }

  // ---- ions: "132Sn", "133mCs", "116Sn-16O", "12C4-1H8"; neutral mass from AME2026, excitation energy from NUBASE2026 ----
  function ions(ame, nubase, ionization) {
    const table = new Map(ame.rows.map(r => [r[2] + r[1], {z: r[0], a: r[1], sym: r[2], excess: r[3], unc: r[4], extrapolated: !!r[5], logT: null, half: '', isomers: []}]));
    for (const r of nubase?.rows || []) { const n = table.get(r[2] + (r[0] + r[1])); if (n) Object.assign(n, {logT: r[6], half: r[7], isomers: (r[11] || []).filter(x => Number.isFinite(x[1]))}); }
    const make = (parts, q, state = '', exc = 0, sExc = 0) => {
      const A = sum(parts, p => p.n * p.nuc.a), excess = sum(parts, p => p.n * p.nuc.excess) + exc, unc = Math.hypot(...parts.map(p => p.n * p.nuc.unc), sExc), single = parts.length === 1 && parts[0].n === 1;
      const series = single && ionization?.series?.[parts[0].nuc.sym], removed = series && q > 0 && q <= series.length ? sum(series.slice(0, q)) / (U_KEV * 1000) : 0; // energy of the removed electrons
      const mass = A + excess / U_KEV, name = parts.map(p => p.nuc.a + (single ? state : '') + p.nuc.sym + (p.n > 1 ? p.n : '')).join('-');
      return {name, q, A, excess, unc, mass, removed, mz: (mass - q * ME_U + removed) / q, smz: unc / U_KEV / q, extrapolated: parts.some(p => p.nuc.extrapolated), nuc: single ? parts[0].nuc : null};
    };
    function parse(text, q = 1) {
      need(Number.isInteger(q) && q >= 1 && q <= 100, 'charge'); let state = '', exc = 0, sExc = 0;
      const words = String(text).normalize('NFKC').trim().split(/[\s·.,;-]+/).filter(Boolean), parts = words.map(w => {
        // "132Sn", "133mXe"; without capitals the element alone goes first ("99mo" is molybdenum, "133mcs" the isomer)
        const [m, nuc] = [/^(\d+)([mnpqrx]\d?)?([A-Z][a-z]?)(\d*)$/, /^(\d+)()([a-z]{1,2})(\d*)$/i, /^(\d+)([mnpqrx]\d?)([a-z]{1,2})(\d*)$/i].map(r => { const h = r.exec(w); return [h, h && table.get(h[3][0].toUpperCase() + h[3].slice(1).toLowerCase() + h[1])]; }).find(x => x[1]) || []; need(nuc, w);
        if (m[2]) { const iso = nuc.isomers.find(x => x[0] === m[2]) || (/^m\d$/.test(m[2]) ? nuc.isomers[m[2][1] - 1] : null); need(iso && words.length === 1 && !m[4], w); state = iso[0]; exc = iso[1]; sExc = Number(iso[4]) || 0; }
        return {nuc, n: Number(m[4] || 1)};
      });
      need(parts.length, String(text)); need(q <= sum(parts, p => p.n * p.nuc.z), 'charge'); return make(parts, q, state, exc, sExc);
    }
    // Every nuclide that lives longer than `seconds`, alone or with one attached molecule, in charge states 1…qmax.
    function all({seconds = 0.01, qmax = 1, attach = []} = {}) {
      const extra = attach.map(t => parse(t, 1)), out = [], lim = Math.log10(seconds);
      for (const n of table.values()) { if (!(n.z >= 1 && n.logT !== null && n.logT >= lim)) continue;
        for (let q = 1; q <= Math.min(qmax, n.z); q++) { const bare = make([{nuc: n, n: 1}], q); out.push(bare);
          for (const x of extra) out.push({...bare, name: bare.name + '-' + x.name, A: bare.A + x.A, excess: bare.excess + x.excess, unc: Math.hypot(bare.unc, x.unc), mass: bare.mass + x.mass, mz: (bare.mass + x.mass - q * ME_U) / q, smz: Math.hypot(bare.unc, x.unc) / U_KEV / q, removed: 0, nuc: n}); } }
      return out;
    }
    return {parse, all, table};
  }
  // Atomic mass excess (keV) of an ion measured to have the mass-to-charge ratio mz (u per charge).
  const excessOf = (ion, mz) => (mz * ion.q + ion.q * ME_U - ion.removed - ion.A) * U_KEV;
  const cyclotron = (mz, B) => E_C * B / (2 * Math.PI * mz * U_KG);

  // ---- 1. frequency ratio: reference – ion – reference – … in a field that drifts ----
  // rows: {t minutes, k 'R' (reference) or 'X' (ion of interest), f Hz, s Hz}
  function simulateRatio({fRef, fIon, pairs, minutes, sigma, drift = 0, wave = 0, period = 60, hidden = 0, seed = 1}) {
    need(fRef > 0 && fIon > 0 && pairs >= 1 && pairs <= 200 && minutes > 0 && sigma > 0 && period > 0, 'input'); const r = random(seed), rows = [];
    for (let i = 0; i <= 2 * pairs; i++) { const t = i * minutes, k = i % 2 ? 'X' : 'R', field = 1 + 1e-9 * (drift * t / 60 + wave * Math.sin(2 * Math.PI * t / period)), f = (k === 'X' ? fIon : fRef) * field * (1 + 1e-9 * hidden * gauss(r));
      rows.push({t, k, f: f + sigma * gauss(r), s: sigma}); }
    return rows;
  }
  const field = ({drift = 0, wave = 0, period = 60}, t) => drift * t / 60 + wave * Math.sin(2 * Math.PI * t / period); // ppb
  // Mean of correlated values: weights from the full covariance matrix.
  function correlatedMean(v, C) {
    const W = inverse(C); if (!W) return null; const row = W.map(r => sum(r)), w = sum(row), mean = sum(row, (x, i) => x * v[i]) / w, d = v.map(x => x - mean), chi2 = Math.max(0, sum(W, (r, i) => d[i] * sum(r, (x, j) => x * d[j])));
    return {mean, inner: 1 / Math.sqrt(w), chi2, weights: row.map(x => x / w)};
  }
  function combine(v, C) {
    const m = correlatedMean(v, C); if (!m) return null; const ndf = v.length - 1, birge = ndf > 0 ? Math.sqrt(m.chi2 / ndf) : null;
    return {R: m.mean, inner: m.inner, outer: birge === null ? null : m.inner * birge, birge, chi2: m.chi2, ndf, error: m.inner * Math.max(1, birge || 0), weights: m.weights};
  }
  function ratios(rows, how = 'linear') { // R = f(reference) / f(ion) at the time of the ion measurement
    const refs = rows.filter(r => r.k === 'R').sort((a, b) => a.t - b.t), out = [], use = [];
    for (const x of rows.filter(r => r.k === 'X').sort((a, b) => a.t - b.t)) {
      let i = -1; while (i + 1 < refs.length && refs[i + 1].t <= x.t) i++;
      if (i < 0 || (how === 'linear' && i + 1 >= refs.length)) continue;
      const a = how === 'linear' ? (x.t - refs[i].t) / (refs[i + 1].t - refs[i].t) : 0, f = (1 - a) * refs[i].f + a * (how === 'linear' ? refs[i + 1].f : 0), R = f / x.f;
      use.push(new Map([[i, (1 - a) / x.f], ...(a > 0 ? [[i + 1, a / x.f]] : [])])); out.push({t: x.t, R, own: R * x.s / x.f});
    }
    const C = out.map((p, i) => out.map((_, j) => sum([...use[i]], ([k, d]) => d * (use[j].get(k) || 0) * refs[k].s ** 2) + (i === j ? p.own ** 2 : 0)));
    return {points: out.map((p, i) => ({t: p.t, R: p.R, s: Math.sqrt(C[i][i])})), covariance: C};
  }
  // Both ions follow one polynomial of time, the ion of interest divided by R. Order 'auto' = lowest BIC of orders 0…5.
  function polynomialRatio(rows, order) {
    const k = rows.filter(r => r.k === 'X').length, n = rows.length; if (!k || k === n) return null;
    if (order === 'auto') return [0, 1, 2, 3, 4, 5].filter(o => o + 3 <= n).map(o => polynomialRatio(rows, o)).filter(Boolean).sort((a, b) => a.bic - b.bic)[0] || null;
    if (order + 2 > n) return null; const lo = Math.min(...rows.map(r => r.t)), hi = Math.max(...rows.map(r => r.t)), T = t => (hi > lo ? 2 * (t - lo) / (hi - lo) - 1 : 0), f0 = rows.find(r => r.k === 'R').f;
    const mean = kind => { const s = rows.filter(r => r.k === kind); return sum(s, r => r.f) / s.length; }; let p = [mean('R') / f0, ...Array(order).fill(0)], u = mean('X') / mean('R'), V = null;
    const P = t => { const x = T(t); let v = 0; for (let i = order; i >= 0; i--) v = v * x + p[i]; return v; };
    for (let it = 0; it < 12; it++) {
      const m = order + 2, H = Array.from({length: m}, () => Array(m).fill(0)), g = Array(m).fill(0);
      for (const r of rows) { const x = T(r.t), own = r.k === 'X', J = [...p.map((_, i) => (own ? u : 1) * x ** i), own ? P(r.t) : 0], w = (f0 / r.s) ** 2, d = r.f / f0 - (own ? u : 1) * P(r.t); for (let i = 0; i < m; i++) { g[i] += w * J[i] * d; for (let j = 0; j < m; j++) H[i][j] += w * J[i] * J[j]; } }
      V = inverse(H); if (!V) return null; const step = V.map(v => sum(v, (x, j) => x * g[j])); p = p.map((v, i) => v + step[i]); u += step[m - 1]; if (Math.max(...step.map(Math.abs)) < 1e-15) break;
    }
    const chi2 = sum(rows, r => ((r.f / f0 - (r.k === 'X' ? u : 1) * P(r.t)) * f0 / r.s) ** 2), ndf = n - order - 2, R = 1 / u, inner = Math.sqrt(V[order + 1][order + 1]) * R * R, birge = ndf > 0 ? Math.sqrt(chi2 / ndf) : null;
    return {R, inner, outer: birge === null ? null : inner * birge, birge, chi2, ndf, error: inner * Math.max(1, birge || 0), order, bic: chi2 + (order + 2) * Math.log(n), curve: t => P(t) * f0};
  }
  function analyseRatio(rows, {method = 'linear', order = 'auto'} = {}) {
    if (method === 'poly') { const fit = polynomialRatio(rows, order); if (!fit) return null; return {...fit, points: rows.filter(r => r.k === 'X').map(r => ({t: r.t, R: fit.curve(r.t) / r.f, s: fit.R * r.s / r.f}))}; }
    const {points, covariance} = ratios(rows, method); if (!points.length) return null; const c = combine(points.map(p => p.R), covariance); return c && {...c, points};
  }
  // Mass of the ion from the ratio, with the parts of its uncertainty in keV. `perU` = relative shift per unit of m/q difference, `rest` = relative rest.
  function massFromRatio({R, error}, ref, ion, {perU = 0, rest = 0} = {}) {
    const mz = R * ref.mz, keV = x => x * ion.q * U_KEV, parts = {frequency: keV(error * ref.mz), reference: keV(R * ref.smz), shift: keV(perU * Math.abs(mz - ref.mz) * mz), rest: keV(rest * mz)};
    return {mz, excess: excessOf(ion, mz), parts, error: Math.hypot(...Object.values(parts))};
  }

  // ---- 2. time of flight: t = b + a √(m/q) ----
  // instrument: b (µs), through and lap (µs at m/q = 100 u), laps
  const flight = ({b, through, lap, laps}, mz) => b + (through + laps * lap) * Math.sqrt(mz / 100);
  // refs: {mz, smz, t µs, s µs}. One reference needs the known time offset b0 ± sb0.
  function calibrateTof(refs, {b0 = 0, sb0 = 0} = {}) {
    need(refs.length && refs.every(r => r.mz > 0 && r.t > 0 && r.s > 0), 'references'); const y = refs.map(r => Math.sqrt(r.mz)), sy = refs.map((r, i) => (r.smz || 0) / (2 * y[i])), n = refs.length;
    if (n === 1) {
      need(refs[0].t > b0, 'offset'); const a = (refs[0].t - b0) / y[0];
      return {a, b: b0, chi2: 0, ndf: 0, birge: null, residuals: [0], parts: (t, s, v) => ({time: s / a, references: (v / y[0]) * refs[0].s / a, masses: (v / y[0]) * sy[0], offset: Math.abs(v / y[0] - 1) * sb0 / a}), mz: t => ((t - b0) / a) ** 2, time: mz => b0 + a * Math.sqrt(mz), band: mz => Math.hypot(Math.sqrt(mz) / y[0] * Math.hypot(refs[0].s, a * sy[0]), (Math.sqrt(mz) / y[0] - 1) * sb0)};
    }
    need(new Set(refs.map(r => r.mz)).size > 1, 'references'); let a = 0, b = 0, W, ym, S, w;
    for (let it = 0; it < 20; it++) { w = refs.map((r, i) => 1 / (r.s ** 2 + (a * sy[i]) ** 2)); W = sum(w); ym = sum(w, (x, i) => x * y[i]) / W; const tm = sum(w, (x, i) => x * refs[i].t) / W; S = sum(w, (x, i) => x * (y[i] - ym) ** 2); const next = sum(w, (x, i) => x * (y[i] - ym) * (refs[i].t - tm)) / S; b = tm - next * ym; if (Math.abs(next - a) <= 1e-15 * Math.abs(next)) { a = next; break; } a = next; }
    const residuals = refs.map((r, i) => r.t - b - a * y[i]), chi2 = sum(residuals, (d, i) => d * d * w[i]), ndf = n - 2, birge = ndf > 0 ? Math.sqrt(chi2 / ndf) : null, f = Math.max(1, birge || 0), c = v => w.map((x, i) => x * (1 / W + (v - ym) * (y[i] - ym) / S));
    return {a, b, chi2, ndf, birge, residuals, mz: t => ((t - b) / a) ** 2, time: mz => b + a * Math.sqrt(mz), band: mz => f * Math.sqrt(1 / W + (Math.sqrt(mz) - ym) ** 2 / S),
      parts: (t, s, v) => { const k = c(v); return {time: s / a, references: f * Math.sqrt(sum(k, (x, i) => (x * refs[i].s) ** 2)) / a, masses: f * Math.sqrt(sum(k, (x, i) => (x * sy[i]) ** 2)), offset: 0}; }};
  }
  // Mass of an ion seen at t ± s with the parts of its uncertainty in keV.
  function massFromTime(cal, ion, t, s) {
    const mz = cal.mz(t), v = Math.sqrt(mz), p = cal.parts(t, s, v), parts = Object.fromEntries(Object.entries(p).map(([k, x]) => [k, 2 * v * x * ion.q * U_KEV]));
    return {mz, excess: excessOf(ion, mz), parts, error: Math.hypot(...Object.values(parts))};
  }

  // ---- 3. which ion, how many laps? ----
  // The peak at t belongs to an ion with m/q after N laps when t = b + (through + N lap) √(m/q / 100). `ppm` is the tolerance in m/q.
  function lapMatches(list, {t, b, through, lap, ppm = 20, most = 2000, shift = null, sShift = 0}) {
    need(t > b && through >= 0 && lap > 0 && ppm > 0, 'input'); const out = [];
    for (const ion of list) { const s = Math.sqrt(ion.mz / 100), N = Math.round(((t - b) / s - through) / lap); if (N < 0 || N > most) continue;
      const at = b + s * (through + N * lap), dev = 2e6 * (t - at) / (t - b); if (Math.abs(dev) > ppm) continue;
      if (shift !== null && Math.abs(s * lap - shift) > 3 * sShift) continue; // the peak moved by one lap time of this ion
      out.push({ion, laps: N, dev, dt: t - at, lap: s * lap}); }
    return out.sort((x, y) => Math.abs(x.dev) - Math.abs(y.dev));
  }
  // Moving the ejection by one lap moves the peak by lap √(m/q / 100): the shift alone gives m/q.
  const mzFromShift = (shift, s, lap) => ({mz: 100 * (shift / lap) ** 2, s: 200 * (shift / lap) ** 2 * s / shift});

  // ---- 4. a flight time that drifts, corrected with the reference ion ----
  function simulateDrift({hours, perMinute, share, tRef, tIon, fwhm, drift, wave, period, seed = 1}) { // drift ppm/h, wave ppm, period min, fwhm and events' h in ns, t in µs
    need(hours > 0 && perMinute > 0 && share > 0 && share < 1 && fwhm > 0 && period > 0, 'input'); const r = random(seed), n = Math.min(60000, poisson(hours * 60 * perMinute, r)), out = [];
    for (let i = 0; i < n; i++) { const m = r() * hours * 60, k = r() < share ? 'X' : 'R', T = k === 'X' ? tIon : tRef, e = drift * m / 60 + wave * Math.sin(2 * Math.PI * m / period); out.push({m, k, t: T * (1 + e * 1e-6) + fwhm / FWHM * 1e-3 * gauss(r)}); }
    return out.sort((a, b) => a.m - b.m);
  }
  // Median of `size` successive reference events, joined by straight lines; each event is divided by the relative change.
  function driftCurve(refs, size) {
    const g = []; for (let i = 0; i + size <= refs.length || (i === 0 && refs.length); i += size) { const part = refs.slice(i, i + size); g.push({m: sum(part, e => e.m) / part.length, t: median(part.map(e => e.t)), n: part.length}); if (i + size > refs.length) break; }
    const base = sum(g, x => x.t * x.n) / sum(g, x => x.n);
    return {groups: g, base, at: m => { if (m <= g[0].m) return g[0].t / base; if (m >= g.at(-1).m) return g.at(-1).t / base; let lo = 0, hi = g.length - 1; while (hi - lo > 1) { const c = (lo + hi) >> 1; g[c].m <= m ? lo = c : hi = c; } return (g[lo].t + (g[hi].t - g[lo].t) * (m - g[lo].m) / (g[hi].m - g[lo].m)) / base; }};
  }
  const applyDrift = (events, curve) => events.map(e => ({...e, t: e.t / curve.at(e.m)}));
  // Width (ns) of the reference peak for each group size: of the events used for the curve, and of every fourth event, kept out of it.
  function groupScan(events, sizes) {
    const refs = events.filter(e => e.k === 'R'), out = [];
    for (const size of sizes) { if (refs.length * 0.75 < size) continue; const own = [], kept = [];
      for (let fold = 0; fold < 4; fold++) { const use = refs.filter((_, i) => i % 4 !== fold), c = driftCurve(use, size); if (!fold) own.push(...applyDrift(use, c).map(e => e.t)); kept.push(...applyDrift(refs.filter((_, i) => i % 4 === fold), c).map(e => e.t)); }
      out.push({size, own: robustWidth(own) * 1000, kept: robustWidth(kept) * 1000}); }
    return out;
  }

  // ---- 5. shift with the number of ions stored together ----
  // Poisson bunches of mean `mean`; each stored ion is detected with probability `eff`; the value moves by `shift` for every further stored ion.
  function simulateBunches({mean, eff, shift, sigma, bunches, seed = 1}) {
    need(mean > 0 && mean <= 50 && eff > 0 && eff <= 1 && sigma > 0 && bunches >= 100 && bunches <= 200000, 'input'); const r = random(seed), c = new Map(); let seen = 0;
    for (let i = 0; i < bunches; i++) { const n = poisson(mean * eff, r); if (!n) continue; const stored = n + poisson(mean * (1 - eff), r), y = shift * (stored - 1) + sigma / Math.sqrt(n) * gauss(r), k = c.get(n) || {n, bunches: 0, w: 0, wy: 0, stored: 0}; seen += n; k.bunches++; k.w += n; k.wy += n * y; k.stored += stored; c.set(n, k); }
    return {classes: [...c.values()].sort((a, b) => a.n - b.n).map(k => ({n: k.n, bunches: k.bunches, y: k.wy / k.w, s: Math.sqrt(sigma ** 2 / k.w + shift ** 2 * mean * (1 - eff) / k.bunches), stored: k.stored / k.bunches})), perBunch: seen / bunches, bunches};
  }
  // Stored ions behind n detected ones. Poisson bunches: the ions not detected are independent of the detected ones, so mean (1 - eff) is added.
  const storedIons = (n, perBunch, eff, how) => (how === 'detected' ? n : how === 'divide' ? n / eff : n + perBunch * (1 - eff) / eff);
  function extrapolate(points, x0) { // points {x, y, s}: weighted straight line read at x0
    if (new Set(points.map(p => p.x)).size < 2) return null; const w = points.map(p => 1 / p.s ** 2), W = sum(w), xm = sum(w, (v, i) => v * points[i].x) / W, ym = sum(w, (v, i) => v * points[i].y) / W, S = sum(w, (v, i) => v * (points[i].x - xm) ** 2), slope = sum(w, (v, i) => v * (points[i].x - xm) * (points[i].y - ym)) / S;
    const line = x => ym + slope * (x - xm), chi2 = sum(w, (v, i) => v * (points[i].y - line(points[i].x)) ** 2), ndf = points.length - 2, birge = ndf > 0 ? Math.sqrt(chi2 / ndf) : null, f = Math.max(1, birge || 0), band = x => f * Math.sqrt(1 / W + (x - xm) ** 2 / S);
    return {value: line(x0), error: band(x0), slope, sSlope: f / Math.sqrt(S), chi2, ndf, birge, line, band};
  }

  // ---- 6. PI-ICR: the whole turns behind a phase ----
  const wrap = d => d - 360 * Math.round(d / 360);
  const simulatePhases = ({f, ms, sigma, seed = 1}) => { const r = random(seed); return ms.map(t => ({ms: t, phase: ((360 * ((f * t / 1000) % 1) + sigma * gauss(r)) % 360 + 360) % 360, s: sigma})); };
  // Frequencies that explain all phases, starting from guess ± sGuess. Each candidate is the weighted mean of the lines f = (n + phase/360) / t.
  function phaseLadder(phases, guess, sGuess, keep = 6) {
    need(phases.length && phases.every(p => p.ms > 0 && p.s > 0) && guess > 0 && sGuess > 0, 'input'); const long = phases.reduce((a, b) => (b.ms > a.ms ? b : a)), T = long.ms / 1000, x = long.phase / 360, lo = Math.ceil((guess - 5 * sGuess) * T - x), hi = Math.floor((guess + 5 * sGuess) * T - x); need(hi - lo < 200000, 'range');
    const out = []; for (let n = lo; n <= hi; n++) {
      let f = (n + x) / T; const lines = phases.map(p => { const t = p.ms / 1000, k = Math.round(f * t - p.phase / 360); return {f: (k + p.phase / 360) / t, s: p.s / (360 * t), turns: k}; });
      const w = [1 / sGuess ** 2, ...lines.map(l => 1 / l.s ** 2)], v = [guess, ...lines.map(l => l.f)], W = sum(w), d = sum(w, (a, i) => a * (v[i] - f)) / W; f += d; const chi2 = sum(w, (a, i) => a * (v[i] - f) ** 2);
      out.push({f, s: 1 / Math.sqrt(W), chi2, lines}); }
    const best = Math.min(...out.map(c => c.chi2)), Z = sum(out, c => Math.exp((best - c.chi2) / 2)); return out.map(c => ({...c, p: Math.exp((best - c.chi2) / 2) / Z})).sort((a, b) => b.p - a.p || a.chi2 - b.chi2).slice(0, keep);
  }
  // Longest safe steps: at every time the frequency known so far must leave one choice of the whole turns, with a margin of z standard deviations.
  function planTimes(sGuess, sigma, longest, z = 4) {
    const step = Math.sqrt((180 / (z * sigma)) ** 2 - 1); if (!(step > 1.05)) return null; const out = []; let t = 1000 * Math.sqrt((180 / z) ** 2 - sigma ** 2) / (360 * sGuess);
    while (t < longest && out.length < 40) { out.push(t); t *= step; } if (t < longest) return null; out.push(longest); return {times: out, step};
  }

  // ---- 6. a measured flight-time spectrum ----
  // Text of a file: two columns (time, counts) or one column (time of every event). Header and comment lines are left out.
  function readSpectrum(text) {
    const lines = String(text).split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^[#%\/]/.test(l)), comma = lines.some(l => /\d,\d+\s*[;\t]/.test(l)) || (lines.length > 0 && lines.every(l => /^\s*"?[A-Za-z]|^-?\d+,\d+$/.test(l))), rows = [];
    let bad = 0; for (const l of lines) { const v = (comma ? l.replace(/(\d),(\d)/g, '$1.$2') : l).split(/[,;\t ]+/).filter(Boolean).map(x => Number(x.replace(/^"|"$/g, ''))); if (Number.isFinite(v[0]) && (v.length < 2 || Number.isFinite(v[1]))) rows.push(v); else bad++; }
    if (rows.length < 3) return null; const two = rows.filter(r => r.length > 1).length > rows.length / 2, used = two ? rows.filter(r => r.length > 1) : rows, x = used.map(r => r[0]);
    if (!two) return {kind: 'events', x: x.sort((p, q) => p - q), n: null, total: x.length, bad, whole: true};
    const pairs = used.map(r => [r[0], r[1]]).sort((p, q) => p[0] - q[0]); if (pairs.some(r => r[1] < 0)) return null;
    return {kind: 'counts', x: pairs.map(r => r[0]), n: pairs.map(r => r[1]), total: sum(pairs, r => r[1]), bad, whole: pairs.every(r => Math.abs(r[1] - Math.round(r[1])) < 1e-9)};
  }
  const spacing = d => { const g = d.x.slice(1).map((v, i) => v - d.x[i]).filter(v => v > 0).sort((p, q) => p - q); return g.length ? g[Math.floor(g.length / 2)] : NaN; };
  // Counts in equal bins. A bin of a file with counts is a whole number of its own bins, so no count is divided.
  function binSpectrum(d, {lo, hi, bw}) {
    if (d.kind === 'events') { const bins = Math.max(1, Math.ceil((hi - lo) / bw)), counts = Array(bins).fill(0); for (const v of d.x) { const i = Math.floor((v - lo) / bw); if (i >= 0 && i < bins) counts[i]++; } return {lo, bw, counts}; }
    const one = spacing(d), k = Math.max(1, Math.round(bw / one)), first = d.x.findIndex(v => v >= lo - one / 2), x0 = d.x[Math.max(0, first)] - one / 2, bins = Math.max(1, Math.floor((hi - x0) / (k * one) + 1e-6)), counts = Array(bins).fill(0);
    d.x.forEach((v, j) => { const i = Math.floor((v - x0) / (k * one)); if (i >= 0 && i < bins) counts[i] += d.n[j]; }); return {lo: x0, bw: k * one, counts};
  }
  // Tallest place and its width at half height: only a start for the fit.
  function highest(d) {
    const N = d.x.length; let mid, w;
    if (d.kind === 'events') { const k = Math.max(3, Math.min(100, Math.ceil(N * 0.05))); let best = 0; for (let i = 0; i + k < N; i++) if (d.x[i + k] - d.x[i] < d.x[best + k] - d.x[best]) best = i; mid = (d.x[best] + d.x[best + k]) / 2; w = Math.max(d.x[best + k] - d.x[best], 1e-12); }
    else { w = 3 * spacing(d); let top = -1; d.n.forEach((v, i) => { const m = v + (d.n[i - 1] || 0) + (d.n[i + 1] || 0); if (m > top) { top = m; mid = d.x[i]; } }); }
    for (let pass = 0; pass < 3; pass++) {
      const bw = w / 6, h = binSpectrum(d, {lo: mid - 12 * w, hi: mid + 12 * w, bw}), m = h.counts.map((_, i) => sum([-1, 0, 1], j => h.counts[i + j] || 0)); let c = m.reduce((a, v, i) => (v > m[a] ? i : a), 0), l = c, r = c; const half = m[c] / 2;
      while (l > 0 && m[l - 1] > half) l--; while (r < m.length - 1 && m[r + 1] > half) r++; const wide = (r - l + 1) * h.bw; mid = h.lo + (l + r + 1) / 2 * h.bw; const next = Math.sqrt(Math.max((wide * 0.5) ** 2, wide ** 2 - (3 * h.bw) ** 2 / 2)); if (Math.abs(next / w - 1) < 0.1) { w = next; break; } w = next;
    }
    return {at: mid, width: w};
  }
  // Fit of all peaks (P = periodic-table-core.js). Range: typed, or everything, or 1200 bins around the tallest peak.
  function fitSpectrum(P, d, {from = null, to = null, width = null, tail = 'auto', most = 12} = {}) {
    const top = highest(d), w = width || top.width; need(w > 0 && Number.isFinite(w), 'width'); let lo = from ?? d.x[0] - w, hi = to ?? d.x.at(-1) + w; const bw = w / 6, wide = (hi - lo) / bw > 1200;
    if (wide) { const mid = Math.min(hi - 600 * bw, Math.max(lo + 600 * bw, top.at)); lo = mid - 600 * bw; hi = mid + 600 * bw; } need(hi > lo, 'range');
    const h = binSpectrum(d, {lo, hi, bw}), find = (k, n) => { const f = P.findPeaks({...h, width: w, freeWidth: true, background: true, tail: k, most: n}); return f && {...f, tail: k}; };
    // The tail is chosen with few peaks: a wrong tail would otherwise be filled up with false ones.
    let k = Number(tail) || 0; if (tail === 'auto') k = [0, 0.5, 1, 2].map(x => find(x, Math.min(most, 4))).filter(Boolean).reduce((a, f) => (a && f.bic > a.bic - 6 ? a : f), null)?.tail ?? 0;
    let best = find(k, most); if (k && tail === 'auto') { const plain = find(0, most); if (plain && (!best || plain.bic < best.bic + 6)) best = plain; }
    return best && {...best, ...h, part: wide, width: best.peaks[0].w};
  }
  // Ions near a mass-to-charge ratio, nearest first: at most `ppm` or three standard deviations away.
  const nearIons = (list, mz, s, ppm) => list.map(ion => ({ion, ppm: (mz / ion.mz - 1) * 1e6, keV: (mz - ion.mz) * ion.q * U_KEV, sigma: Math.abs(mz - ion.mz) / Math.hypot(s, ion.smz)})).filter(x => Math.abs(x.ppm) <= Math.max(ppm, 3e6 * Math.hypot(s, x.ion.smz) / mz)).sort((x, y) => Math.abs(x.keV) - Math.abs(y.keV));
  // Events of several peaks, times in µs, widths (FWHM) in ns.
  function simulateEvents({peaks, fwhm, background = 0, from, to, tail = 0, seed = 1}) { const r = random(seed), out = []; for (const p of peaks) for (let i = poisson(p.n, r); i > 0; i--) out.push(p.t + fwhm / 1000 / FWHM * (gauss(r) + (tail > 0 ? -tail * Math.log(1 - r()) : 0))); for (let i = poisson(background, r); i > 0; i--) out.push(from + (to - from) * r()); return out.sort((x, y) => x - y); }

  // ---- 7. guess the ion ----
  // One ion of interest, one stranger and four answers that differ by at least `gap` widths at the resolving power R.
  function question(I, {R, gap = 1.5, far = 25, seconds = 60, seed = 1}) {
    const r = random(seed), pool = [...I.table.values()].filter(n => n.logT !== null && n.logT > Math.log10(seconds) && !n.extrapolated && n.unc < 20 && n.a >= 40 && n.a <= 230), all = I.all({seconds, qmax: 2, attach: ['1H', '16O', '16O-1H', '1H2-16O', '14N2']}).filter(i => !i.extrapolated && i.unc < 30);
    for (let go = 0; go < 200; go++) {
      const n = pool[Math.floor(r() * pool.length)], home = I.parse(n.a + n.sym, 1), w = home.mz / R, near = all.filter(i => i.name !== home.name && Math.abs(i.mz - home.mz) > gap * w && Math.abs(i.mz - home.mz) < far * w), out = [];
      for (const i of near.map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])) { if (out.every(o => Math.abs(o.mz - i.mz) > gap * w)) out.push(i); if (out.length === 4) break; }
      if (out.length === 4) return {home, answers: out.slice().sort((a, b) => a.A - b.A || a.name.localeCompare(b.name)), truth: out[Math.floor(r() * 4)], width: w};
    }
    return null;
  }

  const api = {U_KEV, ME_U, FWHM, readSpectrum, binSpectrum, highest, fitSpectrum, nearIons, simulateEvents, question, random, gauss, poisson, median, robustWidth, inverse, ions, excessOf, cyclotron, simulateRatio, field, ratios, combine, polynomialRatio, analyseRatio, massFromRatio, flight, calibrateTof, massFromTime, lapMatches, mzFromShift, simulateDrift, driftCurve, applyDrift, groupScan, simulateBunches, storedIons, extrapolate, wrap, simulatePhases, phaseLadder, planTimes};
  if (typeof module === 'object' && module.exports) module.exports = api; else root.ZGMeasure = api;
})(typeof window === 'object' ? window : globalThis);
