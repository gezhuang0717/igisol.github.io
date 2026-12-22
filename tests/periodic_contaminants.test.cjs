const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/periodic-table-core.js');
const load=n=>JSON.parse(fs.readFileSync(__dirname+'/../static/data/'+n,'utf8'));
const m=P.createModel(load('periodic-table.json')),nuc=P.nuclides(load('ame2026.json')),ion=load('ionization-energies.json');
const by=k=>nuc.find(n=>n.sym+n.a===k);
const natural=new Set(m.elements.flatMap(e=>(e.iso||[]).map(i=>e.sym+i.a)));
const species=(els,minor)=>P.ligandSpecies(m,nuc,els.map(([sym,max])=>({sym,max})),minor);
const label=c=>(c.core?c.core.sym+c.core.a:'')+c.parts.map(([s,n])=>s.sym+s.a+':'+n).join(',');
test('Atomic masses: 12C is exactly 12 u, 1H matches AME2026',()=>{
 assert.equal(by('C12').mass,12);assert.ok(Math.abs(by('H1').mass-1.00782503191)<2e-10);
});
test('CO and N2 near 28 u: resolving power about 2500 (textbook doublet)',()=>{
 const r=P.contaminants({nuclides:nuc,species:species([['C',2],['N',2],['O',2],['H',4]],false),maxAtoms:6,core:'none',natural,target:{z:14,a:28,q:1},qMax:1,ppm:2000,limit:5000});
 const mz=l=>r.list.find(c=>label(c)===l).mz,co=mz('C12:1,O16:1'),n2=mz('N14:2');
 assert.ok(Math.abs(co/Math.abs(co-n2)-2492)<5,String(co/Math.abs(co-n2)));
});
test('Molecular contaminant of 133Cs: finds it only inside the window and never lists the target itself',()=>{
 const r=P.contaminants({nuclides:nuc,species:species([['H',3],['O',1]],false),maxAtoms:3,core:'all',natural,target:{z:55,a:133,q:1},qMax:1,ppm:100});
 assert.ok(r.list.every(c=>Math.abs(c.ppm)<=100));assert.ok(!r.list.some(c=>label(c)==='Cs133'));
 assert.ok(r.list.some(c=>label(c)==='In115H1:2,O16:1'||label(c)==='Sn116H1:1,O16:1'),r.list.slice(0,5).map(label).join(' '));
});
test('Charge states: a doubly charged A=2x ion sits near a singly charged A=x ion',()=>{
 const r=P.contaminants({nuclides:nuc,species:[],maxAtoms:0,core:'natural',natural,target:{z:6,a:12,q:1},qMax:2,ppm:2000,ionization:ion});
 assert.ok(r.list.some(c=>c.q===2&&c.core.sym+c.core.a==='Mg24'));
});
test('Isotopologue abundance: natural fraction of 12C16O is about 0.987',()=>{
 const s=P.ligandSets(species([['C',1],['O',1]],true),2),x=s.find(v=>v.parts.map(([sp,n])=>sp.sym+sp.a+n).join()==='C121,O161');
 assert.ok(Math.abs(x.abundance-0.9893*0.99757)<2e-3,String(x.abundance));
});
