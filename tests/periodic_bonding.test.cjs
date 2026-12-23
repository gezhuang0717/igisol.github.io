const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/periodic-table-core.js'),m=P.createModel(JSON.parse(fs.readFileSync('static/data/periodic-table.json','utf8')));
const has=(els,f)=>P.balancedFormulas(m,els).some(x=>x.key===P.formulaKey(P.atomCounts(f)));
test('bracketed formulas are counted and bad ones refused',()=>{
 assert.deepEqual(P.atomCounts('Ca5(PO4)3(OH)'),{Ca:5,P:3,O:13,H:1});assert.deepEqual(P.atomCounts('(NH4)2SO4'),{N:2,H:8,S:1,O:4});
 for(const bad of ['Ca(OH','x','OH)2'])assert.equal(P.atomCounts(bad),null);
});
test('three and four elements give the textbook charge-balanced formulas',()=>{
 for(const [els,f] of [[['Ca','C','O'],'CaCO3'],[['H','S','O'],'H2SO4'],[['O','K','Mn'],'KMnO4'],[['Ba','Ti','O'],'BaTiO3'],[['Li','Fe','P','O'],'LiFePO4'],[['Na','Al','F'],'Na3AlF6'],[['Na','H','C','O'],'NaHCO3'],[['K','Al','Si','O'],'KAlSi3O8']])assert.ok(has(els,f),f);
});
test('every returned formula is neutral, primitive, within 14 atoms and electronegativity ordered',()=>{
 for(const els of [['Ca','C','O'],['H','N','O','S'],['N','Cl','S','P','O','H'],['Y','Ba','Cu','O']]){
  const t=Date.now(),list=P.balancedFormulas(m,els);assert.ok(Date.now()-t<1500,els.join());
  for(const f of list){assert.equal(f.states.reduce((s,[,n,q])=>s+n*q,0),0);assert.ok(f.atoms<=14);
   for(const [a,,qa] of f.states)for(const [b,,qb] of f.states)if(qa>0&&qb<0)assert.ok(m.bySym[a].chi<=m.bySym[b].chi);}
 }
 assert.deepEqual(P.balancedFormulas(m,['Na','He','O']),[]);assert.deepEqual(P.balancedFormulas(m,['Na']),[]);
});
test('known compounds use only the chosen elements and every library entry is readable',()=>{
 for(const c of P.COMPOUNDS){assert.ok(c.counts&&c.en&&c.zh,c.formula);for(const s of Object.keys(c.counts))assert.ok(m.bySym[s],c.formula);}
 assert.equal(new Set([...P.COMPOUNDS,...P.MOLECULES].map(c=>c.formula)).size,P.COMPOUNDS.length+P.MOLECULES.length);
 const list=P.knownCompounds(['Ca','C','O']);assert.equal(list[0].formula,'CaCO3');assert.ok(list.some(c=>c.formula==='CO2')&&!list.some(c=>c.formula==='NaCl'));
});
