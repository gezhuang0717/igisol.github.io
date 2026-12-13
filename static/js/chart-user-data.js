/* User data layer for the chart of nuclides: parse CSV / TSV / TXT / JSON tables in which every row identifies a nuclide by any two of
   Z, N, A (or an element symbol plus A or N) and carries one or more numeric value columns. Pure functions, no DOM. */
(() => {
  'use strict';
  const MAX_ROWS = 20000, MAX_CHARS = 5000000;
  const ALIAS = {
    Z: ['z', 'protons', 'proton', 'protonnumber', 'atomicnumber', 'zp'],
    N: ['n', 'neutrons', 'neutron', 'neutronnumber', 'nn'],
    A: ['a', 'massnumber', 'nucleons', 'amass', 'an'],
    S: ['element', 'symbol', 'sym', 'el', 'elem', 'nuclide', 'isotope', 'name'],
    T: ['state','stateid','nuclearstate','isomer'],
    I: ['measurementid','recordid'],
  };
  const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const role = name => { const n = norm(name); for (const [k, list] of Object.entries(ALIAS)) if (list.includes(n)) return k; return null; };
  const isNum = t => t !== '' && Number.isFinite(Number(t)) && !/^0x/i.test(t);
  function parseMeasurement(raw){
 const s=String(raw??"").trim().replace(/\u2212/g,"-");
 const number="[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?";
 const mantissa="[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)";
 const plain=new RegExp("^"+number+"$");
 const plainToken=s.endsWith('#')?s.slice(0,-1):s.includes('#')?s.replace('#','.'):s;
 if(plain.test(plainToken)){const value=Number(plainToken);return Number.isFinite(value)?{value,sigma:null,inline:false}:null;}
 const p=s.match(new RegExp("^("+mantissa+")([eE][+-]?\\d+)?\\((\\d+|\\?)\\)([eE][+-]?\\d+)?$"));
 if(p){
  if(p[2]&&p[4])return null;
  const e=Number((p[2]||p[4]||"e0").slice(1)),d=(p[1].split(".")[1]||"").length;
  const value=Number(p[1]+"e"+e),sigma=p[3]==="?"?null:Number(p[3]+"e"+(e-d));
  if(!Number.isFinite(value)||sigma!==null&&(!Number.isFinite(sigma)||sigma<0||sigma===0&&/[1-9]/.test(p[3])))return null;
  return {value,sigma,inline:true};
 }
 const m=s.match(new RegExp("^("+number+")\\s*(?:±|\\+\\s*\\/\\s*-)\\s*("+number+"|\\?)$"));
 if(m){
  const value=Number(m[1]),sigma=m[2]==="?"?null:Number(m[2]);
  return Number.isFinite(value)&&(sigma===null||Number.isFinite(sigma)&&sigma>=0)?{value,sigma,inline:true}:null;
 }
 return null;
}
  const split = line => line.includes('\t') ? line.split('\t') : line.includes(';') ? line.split(';') : line.includes(',') ? line.split(',') : line.trim().replace(/\s*(±|\+\s*\/\s*-)\s*/g,'$1').split(/\s+/);

  // Standard CSV/TSV quoting, including embedded separators and newlines.
  function delimited(text,sep){
    const rows=[];let row=[],cell='',quoted=false,closed=false;
    const end=()=>{row.push(cell);cell='';closed=false;};
    const line=()=>{end();if(row.some(v=>v.trim()!=='')&&!row[0].trim().startsWith('#'))rows.push(row);row=[];};
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
      if(c===sep){end();continue;}
      if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;line();continue;}
      if(closed){if(c===' ')continue;throw Error('Characters after a closing quote');}
      if(c==='"'){if(cell.trim())throw Error('Quote inside unquoted cell');cell='';quoted=true;}else cell+=c;
    }
    if(quoted)throw Error('Unclosed quoted field');
    if(cell||row.length||closed)line();
    return rows;
  }
  function canonicalState(v){
    const s=String(v??'').trim().toLowerCase();
    if(['g','gs','ground','ground state','groundstate','0'].includes(s))return 'g';
    if(['m','m1'].includes(s))return 'm';
    if(['*','m?','isomer'].includes(s))return 'm?';
    if(s&&!/^[a-z0-9_? -]{1,80}$/.test(s))throw Error('Invalid state identifier');
    return s;
  }
  const isIsomerState=s=>/^(m\d*|m\?|n)$/.test(String(s));
  function nameState(name){
    const a=String(name??'').trim().match(/^(\d+)(?:(m\d*|\*)?([A-Z][a-z]?)|([A-Z][a-z]?)(m\d*|\*))$/);
    return a?{A:Number(a[1]),symbol:a[3]||a[4],state:a[2]||a[5]?canonicalState(a[2]||a[5]):''}:null;
  }
  function stateChoices(parsed){return [...new Set(parsed.rows.map(r=>r.state||''))].sort((a,b)=>a==='g'?-1:b==='g'?1:a==='coordinate'?-1:b==='coordinate'?1:a.localeCompare(b));}
  function infer(parsed){
    const cols=parsed.valueColumns,normal=x=>String(x).toLowerCase().replace(/[\s_-]/g,'');
    const stripUnit=x=>String(x).replace(/\s*(?:\[[^\]]+\]|\([^)]*\))\s*$/,'').trim();
    const chosen=cols.find(x=>normal(stripUnit(x))==='value')||cols.find(x=>!/(sigma|uncertainty|_raw$)/i.test(x))||cols[0]||'';
    const head=stripUnit(chosen);
    const sigma=cols.find(x=>['sigma','uncertainty','standarduncertainty','uncert','error'].includes(normal(stripUnit(x))))||cols.find(x=>['uncertainty','sigma','error'].some(s=>[normal(x),normal(stripUnit(x))].some(k=>k===normal(chosen)+s||k===normal(head)+s)))||'';
    const units=[...new Set(parsed.rows.map(r=>r.raw?.unit||r.raw?.Unit||'').filter(Boolean))];
    const h=head.toLowerCase();
    const known=h==='bindingenergy'?'keV/nucleon':h==='bindingenergyldmfit'?'keV/nucleon':/^c?fy\d/i.test(head)?'fraction per fission':/^(thermalneutroncapture|thermalneutronfission)$/.test(h)?'b':/^(first|second).+energy$/.test(h)&&!h.includes('over')?'keV':/^(quadrupoledeformation|be4dbe2|firstfourplusoverfirsttwoplusenergy)$/.test(h)?'1':'';
    const unit=units.length===1?String(units[0]):units.length>1?'':known||chosen.match(/\[([^\]]+)\]\s*$/)?.[1]?.trim()||chosen.match(/\((keV|MeV|eV|keV\/nucleon|MeV\/nucleon|Barns|b|fm|s|u)\)$/i)?.[1]?.replace(/^Barns$/i,'b')||'';
    const scale=/^c?fy\d|thermalneutron|halflife|excitedstateenergy|firsttwoplusenergy|secondtwoplusenergy/i.test(head)?'log':/^q|^deltaalpha|pairinggap|separationenergy|bindingenergyldmfit/i.test(head)?'diverging':'linear';
    return {valueColumn:chosen,sigmaColumn:sigma===chosen?'':sigma,unit,scale,label:head};
  }
  function table(text) {
    const raw = String(text ?? '');
    if (raw.length > MAX_CHARS) throw Error('input larger than 5 MB');
    const t = raw.trim();
    if (!t) return { header: [], rows: [] };
    if (t[0] === '[' || t[0] === '{') {
      const j = JSON.parse(t);
      if (Array.isArray(j)) { const header = [...new Set(j.flatMap(o => Object.keys(o)))]; return { header, rows: j.map(o => header.map(h => o[h] ?? '')) }; }
      if (Array.isArray(j.rows) && Array.isArray(j.columns)) return { header: j.columns, rows: j.rows };
      const header = Object.keys(j), n = Math.max(...header.map(h => Array.isArray(j[h]) ? j[h].length : 0));
      return { header, rows: Array.from({ length: n }, (_, i) => header.map(h => j[h][i] ?? '')) };
    }
    const clean=t.replace(/^(?:[ \t]*#[^\r\n]*(?:\r?\n|$))+/,'');
    if(!clean.trim())return {header:[],rows:[]};
    const firstLine=clean.split(/\r?\n/,1)[0],sep=firstLine.includes('\t')?'\t':firstLine.includes(',')?',':firstLine.includes(';')?';':null;
    const records=sep?delimited(clean,sep):clean.split(/\r?\n/).filter(l=>l.trim()&&!l.trim().startsWith('#')).map(split);
    if(!records.length)return {header:[],rows:[]};
    const first=records[0].map(s=>s.trim()),hasHeader=first.some(s=>!isNum(s)&&!parseMeasurement(s));
    const rows=(hasHeader?records.slice(1):records).map(l=>l.map(s=>s.trim()));
    return {header:hasHeader?first:null,rows};
  }

  /* options: symbolToZ (Map) for element symbols; assume: 'ZN' | 'ZA' | 'NA' used when the table has no header. */
  function parse(text, options = {}) {
    const symbolToZ = options.symbolToZ || new Map(), assume = options.assume || 'ZN';
    const { header, rows: raw } = table(text);
    if (!raw.length) return { rows: [], valueColumns: [], errors: [], columns: [], duplicates: 0 };
    if (raw.length > MAX_ROWS) throw Error('at most ' + MAX_ROWS + ' rows');
    const width = Math.max(...raw.map(r => r.length));
    const names = header ? header.map(String) : [...assume.split(''), ...Array.from({ length: width - 2 }, (_, i) => 'value' + (i + 1))];
    if(new Set(names).size!==names.length||names.some(n=>!n.trim()))throw Error('Duplicate or empty columns');
    const roles = names.map(role);
    const ids = {}; roles.forEach((r, i) => { if (r && ids[r] === undefined) ids[r] = i; });
    const have = ['Z', 'N', 'A'].filter(k => ids[k] !== undefined).length + (ids.S !== undefined ? 1 : 0);
    const errors = [];
    const ok = (ids.Z !== undefined && ids.N !== undefined) || (ids.Z !== undefined && ids.A !== undefined) || (ids.N !== undefined && ids.A !== undefined) || ids.S !== undefined;  // a symbol alone works when it carries the mass number (48Ca)
    if (!ok) return { rows: [], valueColumns: [], errors: [{ line: 0, message: 'need two of Z, N, A or element symbol with A or N' }], columns: names, duplicates: 0 };
    const used = new Set(Object.values(ids));
    const valueColumns = names.map((n, i) => ({ name: n || 'col' + (i + 1), index: i })).filter(c => !used.has(c.index) && raw.some(r => parseMeasurement(r[c.index])!==null));
    const rows = [], seen = new Map(); let duplicates = 0;
    const int = (s, lo, hi) => { const x = Number(s); return Number.isInteger(x) && x >= lo && x <= hi ? x : null; };
    raw.forEach((r, i) => {
      const line = i + (header ? 2 : 1), get = k => ids[k] === undefined ? null : String(r[ids[k]] ?? '').trim();
      const cell = k => { const x = get(k); return x === null || x === '' ? null : x; };
      let Z = cell('Z') === null ? null : int(cell('Z'), 0, 130), N = cell('N') === null ? null : int(cell('N'), 0, 260), A = cell('A') === null ? null : int(cell('A'), 1, 390);
      const named=nameState(get('S'));
      if (get('S') !== null && Z === null) { const sym = named?.symbol||get('S').replace(/^\d+/, ''); const z = symbolToZ.get(sym.charAt(0).toUpperCase() + sym.slice(1).toLowerCase()); if (z === undefined) { errors.push({ line, message: 'unknown element symbol ' + get('S') }); return; } Z = z; if (A === null && N === null) { const m = /^(\d+)/.exec(get('S')); if (m) A = Number(m[1]); } }
      if ([['Z', cell('Z'), Z], ['N', cell('N'), N], ['A', cell('A'), A]].some(([, s, v]) => s !== null && v === null)) { errors.push({ line, message: 'Z, N and A must be integers in range' }); return; }
      if (Z !== null && N === null && A !== null) N = A - Z; else if (N !== null && Z === null && A !== null) Z = A - N; else if (Z !== null && N !== null && A === null) A = Z + N;
      else if (Z !== null && N !== null && A !== null && A !== Z + N) { errors.push({ line, message: 'A ≠ Z + N' }); return; }
      if (Z === null || N === null || Z < 0 || N < 0 || Z>130 || N>260 || Z+N<1) { errors.push({ line, message: 'cannot determine Z and N' }); return; }
      if(named&&named.A!==Z+N){errors.push({line,message:'Nuclide name mass number mismatch'});return;}
      if(named&&symbolToZ.has(named.symbol)&&symbolToZ.get(named.symbol)!==Z){errors.push({line,message:'Nuclide name element mismatch'});return;}
      let state;try{state=canonicalState(get('T'));if(named?.state&&state&&state!==named.state){throw Error('State/name conflict');}if(!state&&named?.state)state=named.state;}catch(e){errors.push({line,message:e.message});return;}
      const measurementId=String(get('I')??'').trim(),rawRecord=Object.fromEntries(names.map((n,j)=>[n,String(r[j]??'')]));
      const values = {}, inlineSigmas = {};
      for (const c of valueColumns) { const p=parseMeasurement(r[c.index]);if(p){values[c.name]=p.value;if(p.inline)inlineSigmas[c.name]=p.sigma;} }
      if (!Object.keys(values).length) { errors.push({ line, message: 'no numeric value' }); return; }
      const key=[Z,N,state,measurementId].join(',');
      const item={Z,N,state,measurementId,values,inlineSigmas,raw:rawRecord};
      if(seen.has(key)){duplicates++;if(state||measurementId){errors.push({line,message:'Duplicate state/measurement identity; original row retained'});return;}rows[seen.get(key)]=item;}
      else {seen.set(key,rows.length);rows.push(item);} // legacy unlabelled rows retain the documented last-row behaviour
    });
    return { rows, valueColumns: valueColumns.map(c => c.name), errors, columns: names, duplicates };
  }

  function range(values) { let lo = Infinity, hi = -Infinity; for (const v of values) { if (v < lo) lo = v; if (v > hi) hi = v; } return Number.isFinite(lo) ? [lo, hi] : null; }
  /* percentile range (default 2–98 %) so that a few outliers do not flatten the colour scale */
  function robustRange(values, p = 2) {
    const s = values.filter(Number.isFinite).sort((a, b) => a - b); if (!s.length) return null;
    const at = q => { const x = (s.length - 1) * q / 100, i = Math.floor(x), f = x - i; return s[i] + (s[Math.min(i + 1, s.length - 1)] - s[i]) * f; };
    const lo = at(p), hi = at(100 - p); return lo === hi ? range(s) : [lo, hi];
  }

  const api = Object.freeze({ parse, table, range, robustRange, role, canonicalState, isIsomerState, stateChoices, infer, parseMeasurement });
  if (typeof window !== 'undefined') window.ZGChartUserData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
