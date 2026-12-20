/* AME official display-only precision selection. No mass calculation imports this module. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ZGAMEPrecision = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const numeric = token => /^[-+]?\d+(?:[.#]\d*)?$/.test(token);
  const allowed = token => token === '' || token === '*' || token === 'a' || numeric(token);
  function parse2026(text, rounded) {
    const filename = rounded ? 'massround.mas26' : 'mass.mas26';
    if (!text.includes('file : ' + filename) || !text.includes('24 Oct 2026'))
      throw Error('Wrong AME2026 precision source: ' + filename);
    const wide = !rounded && text.split(/\r?\n/).some(l => l.includes("MASS EXCESS") && l.indexOf("BETA-DECAY ENERGY") === 78);
    const records = new Map();
    text.split(/\r?\n/).forEach((line, i) => {
      const n = line.slice(4, 9).trim(), z = line.slice(9, 14).trim(),
        a = line.slice(14, 19).trim(), element = line.slice(20, 23).trim();
      // Printed rounded table suppresses repeated A entries; A=N+Z is exact.
      if (!/^\d+$/.test(n) || !/^\d+$/.test(z) || !/^[A-Za-z]{1,3}$/.test(element) ||
          (!rounded && !/^\d+$/.test(a))) return;
      const A = Number(n) + Number(z), key = z + ',' + n;
      if (A < 1 || (a && Number(a) !== A) || records.has(key))
        throw Error('Invalid/duplicate AME identity at line ' + (i + 1));
      const field = (start, end) => line.slice(start, end).trim();
      const [me, bea, beta, direction, atom] = wide
        ? [[field(28,42),field(42,54)], [field(54,67),field(67,78)],
           [field(81,94),field(94,105)],field(78,81),line.slice(105).trim().split(/\s+/)]
        : [[field(28,42),field(42,54)], [field(54,65),field(65,72)],
           [field(75,86),field(86,96)],field(72,75),line.slice(96).trim().split(/\s+/)];
      if (![...me, ...bea, ...beta, ...atom].every(allowed) || atom.length !== 3 || !/^\d+$/.test(atom[0]))
        throw Error('Unexpected AME data token at line ' + (i + 1));
      records.set(key, {Z:Number(z), N:Number(n), A, element, line:i+1, me, bea, beta, direction, atom});
    });
    if (records.size !== 3723) throw Error(filename + ': expected 3723, got ' + records.size);
    return records;
  }
  function paired(fullText, roundedText) {
    const full = parse2026(fullText, false), rounded = parse2026(roundedText, true);
    for (const [id, r] of full) {
      const q = rounded.get(id);
      if (!q || q.element !== r.element || q.A !== r.A) throw Error('Mismatched official AME state ' + id);
    }
    return {full, rounded};
  }
  // Decimal-string unit conversion; no binary floating point rounding, no lost trailing zeroes.
  function shift(token, exponent) {
    if (!numeric(token)) return token;
    if (!exponent) return token;
    const estimated = token.includes('#'), raw = token.replace('#', '.'), sign = raw.startsWith('-') ? '-' : '',
      unsigned = raw.replace(/^[-+]/, ''), [whole, fraction=''] = unsigned.split('.'),
      digits = whole + fraction, point = whole.length + exponent;
    let left, right;
    if (point <= 0) { left='0'; right='0'.repeat(-point)+digits; }
    else if (point >= digits.length) {left=digits+'0'.repeat(point-digits.length);right='';}
    else {left=digits.slice(0,point);right=digits.slice(point);}
    left=left.replace(/^0+(?=\d)/,'');
    return sign+left+(right?'.'+right:'')+(estimated?'#':'');
  }
  function atomic(record) {
    const [whole, fractional, sigma] = record.atom;
    const f = shift(fractional, -6);
    if (!f.startsWith('0.')) return null;  // never infer from malformed/missing fields
    return [whole+f.slice(1), shift(sigma,-6)];
  }
  function pair(record, quantity, exponent=0) {
    if (!record) return null;
    let values;
    if (quantity==='me') values=record.me;
    else if (quantity==='bea' || quantity==='BEA') values=record.bea;
    else if (quantity==='atomic') return atomic(record);
    else if (quantity==='dme') return [shift(record.me[1],exponent)];
    else if (quantity==='qbm' && record.direction==='B-') values=record.beta;
    else if (quantity==='qec' && record.direction==='B+') values=record.beta;
    else return null; // not tabulated here, or wrong beta channel: do not substitute
    return values.map(x=>shift(x,exponent));
  }
  function format(values, unknown='?') {
    if (!values || values[0] == null || ['', '*', '—'].includes(String(values[0]).trim())) return '—';
    return values.length===1 ? values[0] : values[0]+' ± '+(values[1] === 0 ? '0' : values[1] || unknown);
  }
  /* Exact decimal presentation, independent of stored numerical values. */
  function formatDisplayPair(values, unknown='?', options={}) {
    if (!values || values[0] == null || ['', '*', '—'].includes(String(values[0]).trim())) return '—';
    const text = x => String(x ?? '').trim().replace(/\s*#\s*$/, '#');
    const parse = token => {
      const raw = text(token), flagged = raw.includes('#');
      const t = raw.endsWith('#') ? raw.slice(0,-1) : raw.replace('#','.');
      const m = /^([+-]?)(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(t);
      if (!m) return null;
      const exp = Number(m[4] || 0), frac = m[3] || '';
      if (!Number.isSafeInteger(exp) || Math.abs(exp) > 40 || m[2].length + frac.length > 80) return null;
      const digits = m[2]+frac, pos = m[2].length+exp;
      const whole = (pos<=0?'0':digits.slice(0,pos).padEnd(pos,'0')).replace(/^0+(?=\d)/,'');
      const rest = pos<=0?'0'.repeat(-pos)+digits:digits.slice(pos);
      return {sign:m[1],whole,frac:rest,flag:flagged?'#':''};
    };
    const rawValue=text(values[0]), v=parse(rawValue);
    const rawSigma=text(values[1]), s=parse(rawSigma);
    const known=s && s.sign!=='-';
    const lexical=rawSigma.endsWith('#')?rawSigma.slice(0,-1):rawSigma.replace('#','.');
    const wideSigma=!s&&/^[+]?\d+(?:\.\d*)?(?:e[+-]?\d+)?$/i.test(lexical)&&Number.isFinite(Number(lexical));
    const normalized=(p,d=p.frac.length)=>p.sign+p.whole+(d?'.'+p.frac.padEnd(d,'0'):'')+p.flag;
    const vText=v?normalized(v):rawValue;
    if (options.show===false || values.length===1) return vText;
    const sText=known?normalized(s):wideSigma?rawSigma:unknown;
    if (options.notation!=='parentheses' || !v || wideSigma) return vText+' ± '+sText;
    if (!known) return vText+'('+unknown+')';
    const d=Math.max(v.frac.length,s.frac.length);
    const digits=(s.whole+s.frac.padEnd(d,'0')).replace(/^0+(?=\d)/,'');
    return normalized(v,d)+'('+digits+s.flag+')';
  }
  // Computed labels only: two significant digits in a positive uncertainty,
  // and a central value at the same decimal place. Never use for source tokens
  // or exported numerical records. Unsupported ranges retain full display.
  function displayNumber(n) {
    if (!Number.isFinite(n)) return String(n);
    const short=Number(n.toPrecision(14));
    return String(Math.abs(n-short)<=4*Number.EPSILON*Math.abs(n)?short:n);
  }
  function derivedDisplayPair(value, sigma) {
    if (!Number.isFinite(value)||!Number.isFinite(sigma)||sigma<=0) return null;
    // Round the shortest decimal representation once, with ties away from
    // zero. Keep the integer coefficient exact even for large central values.
    const fixed=(n,places)=>{
      const [mantissa,e]=Math.abs(n).toExponential().split('e');
      const digits=mantissa.replace('.',''), cut=Number(e)+1+places;
      if(cut<0) return places>0?'0.'+'0'.repeat(places):'0';
      const kept=digits.slice(0,cut).padEnd(cut,'0') || '0';
      const units=BigInt(kept)+(digits[cut]>='5'?1n:0n);
      const sign=n<0 && units!==0n?'-':'';
      const str=String(units).padStart(places+1,'0');
      if(places<=0) return sign+str+(units===0n?'':'0'.repeat(-places));
      return sign+str.slice(0,-places)+'.'+str.slice(-places);
    };
    let places=1-Number(sigma.toExponential().split('e')[1]);
    if (places<-12||places>21||Math.abs(value)>=1e21) return null;
    const rounded=Number(fixed(sigma,places));
    places=1-Number(rounded.toExponential().split('e')[1]);
    if (places<-12||places>20) return null;
    return [fixed(value,places),fixed(rounded,places)];
  }
  function matches(record, row) {
    if (!record || !row || !Number.isFinite(row[3])) return false;
    const n = s=>numeric(s)?Number(s.replace('#','.')):null;
    return n(record.me[0])===row[3] && n(record.me[1])===row[4] &&
      record.me[0].includes('#')===!!row[5] && record.me[1].includes('#')===!!row[13];
  }
  return Object.freeze({parse2026, paired, shift, pair, format, formatDisplayPair, displayNumber, derivedDisplayPair, matches});
});
