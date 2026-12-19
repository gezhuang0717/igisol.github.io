'use strict';
// Regression examples are synthetic neutral-atom ground-state mass substitutions.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const P=require('../static/js/physics.js');
const W=require('../static/js/nuclear-studio-workspace.js');
const E=require('../static/js/ame-evaluated.js');
const editions={};
for(const year of [2020,2026]){
 const masses=require('../static/data/ame'+year+'.json');
 const source=require('../static/data/ame'+year+'-reactions.json');
 const reactions=Object.fromEntries(Object.entries(source.records).map(([k,r])=>[k,r.values.s2n]));
 editions['AME'+year]={masses,reactions,reactionEdition:E.fromData(source).edition};
}
const labels=new Map(editions.AME2026.masses.rows.map(([z,a,s])=>[z+','+(a-z),a+s]));
const inputs=body=>W.massInputs('Z,N,state,quantity,unit,value,sigma,input_kind,reference\n'+body,
 (z,n)=>labels.get(z+','+n));
const tin=inputs('50,81,g,me,keV,-77000,1.2,hypothetical,example\n'+
 '50,82,g,me,keV,-76500,,hypothetical,example\n50,83,g,me,keV,-71000,0.8,hypothetical,example');
const compare=(rows=tin,quantity='s2n',sources=editions)=>W.compareEditions({inputs:rows,quantity,editions:sources});
const close=(v,target)=>assert.ok(Number.isFinite(v)&&Math.abs(v-target)<1e-8,v+' vs '+target);

test('paired S2n preserves separate neutron constants, published references, exact raw tokens and unknowns',async()=>{
 const bytes=fs.readFileSync(require.resolve('../static/data/ame2026-covariance.bin'));
 await P.installCovariance(Uint8Array.from(bytes).buffer);
 const out=compare();
 assert.deepEqual(out.map(r=>r.A),[131,132,133,134,135]);
 for(const [i,r] of out.entries()){
  assert.deepEqual([r.Z,r.N,r.state,r.source_state_index,r.quantity,r.unit],[50,i+81,'g',0,'s2n','keV']);
  close(r.ame2020_shift,[-264.579,-46.554,390.689,46.554,-126.110][i]);
  close(r.ame2026_shift,[-278.343,-46.541,404.452,46.541,-126.109][i]);
  for(const p of ['ame2020_','ame2026_']){
   assert.equal(r[p+'status'],'ok');
   assert.equal(r[p+'sigma']==='',[132,134].includes(r.A));
   assert.equal(r[p+'delta_sigma'],'');
   assert.equal(r[p+'shift_sigma'],'');
  }
  assert.equal(r.reference_2026_minus_2020_sigma,'');
 }
 const t=out[2];
 assert.equal(t.neighbour_nuclide,'131Sn');
 assert.equal(t.input_nuclide,'133Sn');
 assert.equal(t.neighbour_me_keV,-77000);
 assert.equal(t.input_reference,'example');
 close(t.ame2020_value,10142.63612);
 close(t.ame2026_value,10142.63614);
 close(t.ame2020_delta,390.68842);
 close(t.ame2026_delta,404.45214);
 assert.equal(t.reference_2026_minus_2020,-13.7637);
 assert.equal(out[4].reference_2026_minus_2020,0.001);
 assert.equal(t.ame2026_reference_raw,'9738.1840');
 assert.equal(t.ame2026_reference_sigma_raw,'2.6922');
 close(out[0].ame2020_sigma,17.311640614753993);
 close(out[0].ame2026_sigma,2.1455500201503233);
 assert.match(out[0].ame2026_uncertainty_model,/AMDC/);
 P.setCovarianceEnabled(false);
 try{
  const d=compare();
  close(d[0].ame2026_sigma,2.1458895065683135);
  close(d[0].ame2026_value,out[0].ame2026_value);
  close(d[0].ame2020_sigma,out[0].ame2020_sigma);
 }finally{P.setCovarianceEnabled(true);}
});
test('ME uses the same canonical keV inputs in both editions, distinguishing zero and missing uncertainty',()=>{
 const rows=inputs('50,82,g,me,MeV,-76.5,0,reported,private example\n50,81,g,atomic,u,130.9,,hypothetical,example');
 const [one,two]=compare(rows,'me');
 assert.equal(one.ame2020_sigma,'');assert.equal(one.ame2026_sigma,'');
 close(one.ame2020_value,(130.9-131)*P.C.uKeV);
 assert.equal(two.ame2020_sigma,0);assert.equal(two.ame2026_sigma,0);
 assert.equal(two.input_sigma_keV,0);
 assert.equal(two.input_reference,'private example');
 close(two.ame2020_delta,46.554);close(two.ame2026_delta,46.541);
 close(two.reference_2026_minus_2020,0.013);
});
test('9N is absent in AME2020 and cannot create an AME2020 11N stencil',()=>{
 const n=inputs('7,2,g,me,keV,45000,1,hypothetical,example');
 const [a,b]=compare(n);
 assert.equal(a.nuclide,'9N');assert.equal(b.nuclide,'11N');
 assert.deepEqual(Object.keys(a),Object.keys(b));
 assert.equal(a.ame2026_status,'missing_mass');
 assert.equal(b.ame2020_status,'missing_mass');
 assert.equal(b.ame2020_value,'');assert.equal(b.ame2020_shift,'');
 assert.equal(b.ame2020_reference_raw,'*');
 assert.equal(b.ame2026_status,'ok');close(b.ame2026_shift,-103.225);
 assert.equal(b.reference_2026_minus_2020,'');
 const [m]=compare(n,'me');
 assert.equal(m.ame2020_status,'missing_mass');assert.equal(m.ame2020_value,'');
 assert.equal(m.ame2026_value,45000);
});
test('published S2n is never silently replaced by a recalculation when missing',()=>{
 const src={...editions,AME2026:{...editions.AME2026,reactions:null}};
 const out=compare(tin,'s2n',src);
 const r=out[2];
 assert.equal(r.ame2026_status,'missing_reference');
 assert.equal(r.ame2026_reference,'');assert.equal(r.ame2026_delta,'');
 close(r.ame2026_shift,404.452);close(r.ame2026_value,10142.63614);
 assert.equal(r.ame2020_status,'ok');
 assert.deepEqual(Object.keys(r),Object.keys(compare()[2]));
});
test('extrapolation flags distinguish an unchanged estimated neighbour from a changed mass',()=>{
 const [r]=compare(inputs('50,50,g,me,keV,-57247,1,hypothetical,example'));
 assert.equal(r.ame2026_reference_raw,'32291#');
 assert.equal(r.ame2026_reference_sigma_raw,'557#');
 assert.equal(r.ame2026_value_extrapolated,1);
 assert.equal(r.ame2026_delta_extrapolated,1);
 assert.equal(r.ame2026_shift_extrapolated,0);
 // AME2020 lacks 98Sn, so there is no reference difference at 100Sn.
 assert.equal(r.reference_2026_minus_2020_extrapolated,'');
 const [both,tail]=compare(inputs('50,89,g,me,keV,-39000,1,hypothetical,example'));
 assert.equal(both.reference_2026_minus_2020_extrapolated,1);
 assert.equal(both.reference_2026_minus_2020,40);
 assert.equal(both.ame2020_value_extrapolated,1);
 assert.equal(both.ame2026_value_extrapolated,0);
 assert.equal(tail.ame2026_shift_extrapolated,1);
 assert.equal(tail.ame2020_status,'missing_mass');
});
test('invalid input identity, units, duplicated mass or mismatched reaction edition must fail',()=>{
 const old=editions.AME2020;
 const reaction=old.reactions['50,82'];
 assert.throws(()=>compare([tin[0],tin[0]]),/duplicate/);
 assert.throws(()=>compare([{...tin[0],state:'m'}]),/Invalid/);
 assert.throws(()=>compare([{...tin[0],label:'131Sb'}]),/Invalid/);
 assert.throws(()=>compare(tin,'sn'),/s2n/);
 for(const m of [{masses:editions.AME2026.masses},{reactionEdition:'AME2026'},
                  {masses:{...old.masses,metadata:{...old.masses.metadata,columns:['MeV']}}},
                  {reactions:{'50,82':{...reaction,raw:'0'}}},
                  {reactions:{'50,82':{...reaction,raw_uncertainty:'2.7224#'}}},
                  {reactions:{'50,82':{...reaction,evaluation_edition:'AME2026'}}}]){
  assert.throws(()=>compare(tin,'s2n',{...editions,AME2020:{...old,...m}}),/AME2020/);
 }
});
test('four disjoint input groups cover every complete published S2n pair in both mass snapshots',()=>{
 // N and N-2 always lie in different groups. Vary one and only one term
 // in every affected pair, including cases with a missing historical mass.
 const masses={},covered={};
 for(const [name,src] of Object.entries(editions)){
  masses[name]=new Map(src.masses.rows.map(([z,a,s,v])=>[z+','+(a-z),v]));
  covered[name]=new Set();
 }
 const locked=new Set(['0,1','1,0','2,2']);
 const groups=[[],[],[],[]];
 for(const [Z,A,s,v] of editions.AME2026.masses.rows){
  const N=A-Z;
  if(locked.has(Z+','+N))continue;
  groups[N%4].push({Z,N,A,label:A+s,me:v+(A%2?1.25:-2.50),e:A%11?0.75:null,kind:'hypothetical',reference:'synthetic'});
 }
 for(const group of groups){
  const changed=new Map(group.map(r=>[r.Z+','+r.N,r]));
  for(const row of compare(group)){
   const k=row.Z+','+row.N,p=row.Z+','+(row.N-2);
   const x=changed.get(k)||changed.get(p);
   assert.ok(x);
   for(const [name,map] of Object.entries(masses)){
    const b=name.toLowerCase()+'_';
    if(!map.has(k)||!map.has(p)){
     assert.equal(row[b+'status'],'missing_mass');
     assert.equal(row[b+'value'],'');
     continue;
    }
    covered[name].add(k);
    const tab=editions[name].reactions[k],base=map.get(p)+2*map.get('0,1')-map.get(k);
    const shift=changed.has(k)?map.get(k)-x.me:x.me-map.get(p);
    assert.equal(row[b+'status'],'ok');
    assert.equal(row[b+'reference_raw'],tab.raw);
    assert.equal(row[b+'reference_sigma_raw'],tab.raw_uncertainty);
    assert.equal(row[b+'sigma']==='',x.e===null);
    close(row[b+'shift'],shift);
    close(row[b+'value'],base+shift);
    close(row[b+'delta'],base+shift-tab.value);
   }
  }
 }
 assert.equal(covered.AME2020.size,3321);
 assert.equal(covered.AME2026.size,3486);
});
