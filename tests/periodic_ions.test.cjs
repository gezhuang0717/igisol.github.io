const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/periodic-table-core.js');
const m=P.createModel(JSON.parse(fs.readFileSync(__dirname+'/../static/data/periodic-table.json','utf8')));
const ion=JSON.parse(fs.readFileSync(__dirname+'/../static/data/ionization-energies.json','utf8'));

test('Ion series: one energy per electron, total binding energy of He is 79 eV',()=>{
 assert.equal(P.ionSeries(ion,'Sn').length,50);assert.equal(P.ionSeries(ion,'Og'),null);
 assert.ok(Math.abs(P.ionTotal(P.ionSeries(ion,'He'))-79.005)<0.01);
});
test('Shell groups cover every charge state once, outermost shell first',()=>{
 for(const e of m.elements.filter(x=>x.z<=103)){
  const g=P.ionGroups(m,e.sym);assert.equal(g[0].from,1);assert.equal(g[g.length-1].to,e.z);
  g.forEach((x,i)=>{if(i)assert.equal(x.from,g[i-1].to+1);});
 }
 assert.deepEqual(P.ionGroups(m,'Ne').map(x=>[x.n,x.to-x.from+1]),[[2,8],[1,2]]);
});
test('Isoelectronic sequence: hydrogen-like ions scale roughly with Z squared',()=>{
 const h=P.isoelectronic(ion,m,1);assert.equal(h.length,103);assert.equal(h[0].charge,0);
 const fe=h.find(x=>x.sym==='Fe');assert.equal(fe.charge,25);assert.ok(fe.ev>13.6*26*26);
 assert.equal(P.isoelectronic(ion,m,10).find(x=>x.sym==='Ne').charge,0);
});
test('Formulas balance charge: NaCl, MgO, Al2O3 and O2; metals only give none',()=>{
 const f=(a,b)=>P.formulas(m,a,b).map(x=>`${x.a}${x.na}${x.b||''}${x.nb}`);
 assert.deepEqual(f('Na','Cl'),['Na1Cl1']);assert.deepEqual(f('O','Mg'),['Mg1O1']);
 assert.ok(f('Al','O').includes('Al2O3'));assert.deepEqual(f('O','O'),['O20']);assert.deepEqual(f('Fe','Cu'),[]);
});
