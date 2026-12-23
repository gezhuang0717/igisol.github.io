const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/periodic-table-core.js'),LANGS=['en','zh','fi','de','ja','fr'];
const s=fs.readFileSync('static/js/periodic-table.js','utf8'),end=s.indexOf('\n',s.indexOf('for (const l of Object.keys(BOND_UI))'));
const UI=new Function(s.slice(s.indexOf('const LANGS'),end)+';return UI;')();
test('every panel string exists in all six languages with the same placeholders',()=>{
 const vars=x=>[...String(x).matchAll(/\{(\w+)\}/g)].map(v=>v[1]).sort().join();
 for(const l of LANGS)for(const [k,v] of Object.entries(UI.en)){assert.ok(UI[l][k],`${l} ${k}`);assert.equal(vars(UI[l][k]),vars(v),`${l} ${k}`);}
});
test('every library compound has its own name in all six languages',()=>{
 const all=[...P.COMPOUNDS,...P.MOLECULES];assert.deepEqual(Object.keys(P.COMPOUND_NAMES).sort(),all.map(c=>c.formula).sort());
 for(const l of LANGS){const names=all.map(c=>P.compoundName(c,l));assert.ok(names.every(Boolean));assert.equal(new Set(names).size,all.length,l);}
 for(const c of all){const ja=P.COMPOUND_NAMES[c.formula].ja;assert.match(ja,/[\u3040-\u30ff\u4e00-\u9fff]/);assert.equal(P.compoundName(P.knownCompounds(Object.keys(P.atomCounts(c.formula))).find(k=>k.formula===c.formula),'ja'),ja);}
});
test('the Bonding guide names the Contaminants tab by its label',()=>{for(const l of ['en','zh','fi','de','ja'])assert.ok(UI[l].b_steps[2].includes(UI[l].tab_contam),l);});
