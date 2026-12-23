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
test('a typed nucleus is read with mass number, isomer mark and charge',()=>{
 const p=t=>{const r=P.parseNuclide(m,t);return r&&[r.element.sym,r.a,r.state,r.q]};
 assert.deepStrictEqual(p('132Sn'),['Sn',132,'',null]);
 assert.deepStrictEqual(p('Sn-132m'),['Sn',132,'m',null]);
 assert.deepStrictEqual(p('132mSn'),['Sn',132,'m',null]);
 assert.deepStrictEqual(p('178m2Hf'),['Hf',178,'n',null]);
 assert.deepStrictEqual(p('caesium 133'),['Cs',133,'',null]);
 assert.deepStrictEqual(p('133Cs2+'),['Cs',133,'',2]);
 assert.deepStrictEqual(p('铯133'),['Cs',133,'',null]);
 assert.deepStrictEqual(p('149Sm'),['Sm',149,'',null]);
 assert.deepStrictEqual(p('Cs'),['Cs',null,'',null]);
 assert.strictEqual(P.parseNuclide(m,'xyz 12'),null);
});
test('formulas and molecular targets',()=>{
 assert.deepStrictEqual(P.parseFormula(m,'F'),[{sym:'F',a:19,n:1}]);
 assert.deepStrictEqual(P.parseFormula(m,'13C 16O2'),[{sym:'C',a:13,n:1},{sym:'O',a:16,n:2}]);
 assert.strictEqual(P.parseFormula(m,'Qq'),null);
 const bare=P.targetIon(nuc,{z:56,a:138,q:1}),mol=P.targetIon(nuc,{z:56,a:138,q:1,attached:P.parseFormula(m,'F')}),f=nuc.find(n=>n.sym==='F'&&n.a===19);
 assert.ok(Math.abs(mol.mz-bare.mz-f.mass)<1e-9);
 const exc=P.targetIon(nuc,{z:50,a:132,q:2,excitationKeV:4848.52});
 assert.ok(Math.abs((exc.mass-P.targetIon(nuc,{z:50,a:132,q:2}).mass)*P.U_KEV-4848.52)<1e-6);
 const r=P.contaminants({nuclides:nuc,species:species([['F',1]],false),maxAtoms:1,core:'natural',natural:new Set(['Ba138']),target:{z:56,a:138,q:1,attached:P.parseFormula(m,'F')},qMax:1,ppm:100});
 assert.ok(!r.list.some(c=>c.core&&c.core.sym==='Ba'&&c.core.a===138),'the molecular target is not its own contaminant');
});
test('known gases and fragments: C3F8 and CF3 are found and named, also beyond the atom limit',()=>{
 const lib=P.libraryIons(m,nuc),r=P.contaminants({nuclides:nuc,species:[],maxAtoms:0,core:'none',natural,target:{z:82,a:188,q:1},qMax:1,ppm:1000,library:lib,limit:200});
 const hit=r.list.find(c=>c.molecule&&c.molecule.formula==='C3F8');
 assert.ok(hit,'C3F8 missing');assert.equal(hit.molecule.is.zh,'八氟丙烷');assert.ok(Math.abs(hit.mz-187.986677)<2e-6,String(hit.mz));
 const cf3=lib.find(x=>x.formula==='CF3');assert.ok(cf3.of.some(x=>x.formula==='C3F8'));assert.ok(Math.abs(P.ionMz(cf3.mass,1)-68.994661)<2e-6);
 for(const mol of P.MOLECULES)for(const f of [mol.formula,...mol.fragments])assert.ok(P.moleculeSet(m,nuc,f),f);
});
