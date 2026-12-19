'use strict';
// Run with RUN_MASS_SCOPE_FULL=1 to compare the optimized selection with both entire AME tables.
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const P=require('../static/js/physics.js'), S=require('../static/js/mass-surface.js');
const E=require('../static/js/ame-evaluated.js'), W=require('../static/js/nuclear-studio-workspace.js');
const chart=fs.readFileSync(require.resolve('../static/js/nuclide-chart.js'),'utf8');
const method=chart.slice(chart.indexOf('    recalculateLocalMasses('),chart.indexOf('    compareLocalObservable('));
const exercise='50\t81\t-77000\t1.2\n50\t82\t-76500\t\n50\t83\t-71000\t0.8\n';
function apiFor(year){
 const edition='AME'+year, table=require('../static/data/ame'+year+'.json');
 const published=E.fromData(require('../static/data/ame'+year+'-reactions.json'));
 const masses=new Map(), centres=[];
 for(const [z,a,s,v,e,est,sest] of table.rows){
  const n=a-z;
  masses.set(z+','+n,P.primitive(edition+':'+(z*1000+n),v,e,!!est,!!sest));
  if(process.env.RUN_MASS_SCOPE_FULL==='1'||(z>=48&&z<=52))centres.push([z,n,a+s]);
 }
 const strict=(z,n)=>masses.get(z+','+n)||null;
 const constants={MEn:strict(0,1),MEH:strict(1,0),MEa:strict(2,2),MEd:strict(1,1)};
 const resolve=(z,n)=>centres.find(([Z,N])=>Z===z&&N===n)?.[2];
 const reference=(z,n,q,base)=>E.apply(base,published.get(z,n,q))||base;
 const calls=[];
 const context={strict,constants,centres,resolve,reference,edition,W:{...W,massSurface(opts){
   calls.push(opts.centres.length);return W.massSurface(opts);
 }}};
 const api=vm.runInNewContext('({'+method+'localMassReference(){return context;}})',{context});
 return {calls,context,run:api.recalculateLocalMasses.bind(api),raw:W.appendMassCells('',exercise,resolve).text};
}
test('affected S2n only selects the inverse stencil, preserves both editions, sigmas and references',async()=>{
 const raw=fs.readFileSync(require.resolve('../static/data/ame2026-covariance.bin'));
 await P.installCovariance(Uint8Array.from(raw).buffer);
 for(const year of [2020,2026]){
  const {run,raw:input,calls,context}=apiFor(year);
  const started=performance.now(), all=run(input,'s2n'), split=performance.now();
  const affected=run(input,'s2n','affected'),end=performance.now();
  const expected=all.rows.filter(r=>r.affected);
  assert.deepEqual(affected.rows,expected);
  assert.equal(affected.text,W.table(Object.keys(expected[0]),expected));
  assert.deepEqual(calls,[context.centres.length,5]);
  assert.deepEqual(affected.rows.map(r=>r.A).sort((a,b)=>a-b),[131,132,133,134,135]);
  for(const r of affected.rows){
    assert.equal(r.reference_edition,'AME'+year);
    assert.equal(r.delta_sigma,'');
    assert.equal(r.sigma==='',r.A===132||r.A===134);
    if(r.A===131)assert.ok(Math.abs(r.sigma-(year===2026?2.1455500201503233:17.311640614753994))<1e-10);
  }
  console.log('AME'+year,JSON.stringify({centres:calls[0],complete:all.rows.length,selected:calls[1],
   all_ms:+(split-started).toFixed(2),selected_ms:+(end-split).toFixed(2)}));
 }
});
test('input errors still stop before pruning, overlapping changes deduplicate and gaps stay missing',()=>{
 const {run,calls,context,raw}=apiFor(2026);
 assert.throws(()=>run(raw+'\n'+raw.split('\n')[1],'s2n','affected'));
 assert.equal(calls.length,0);
 const extra=W.appendMassCells(raw,'49\t81\t-70000\t0',context.resolve).text;
 // Simulate a missing neighbour. Its absence cannot fabricate a complete row.
 const old=context.strict;
 context.strict=(z,n)=>z===50&&n===79?null:old(z,n);
 const full=run(extra,'s2n'), part=run(extra,'s2n','affected');
 assert.deepEqual(part.rows,full.rows.filter(r=>r.affected));
 assert.equal(calls.at(-1),7);
 assert.ok(part.rows.every(r=>!(r.N===81&&r.Z===50)));
 assert.ok(part.rows.some(r=>r.Z===49));
});
test('other observables and full scopes keep all requested centres across cache boundaries',()=>{
 const {run,context,calls,raw}=apiFor(2026);
 context.centres=context.centres.filter(([z])=>z>=49&&z<=51);
 const {centres,strict,constants}=context;
 const inputs=W.massInputs(raw,context.resolve);
 const changed=(z,n)=>{const u=inputs.find(r=>r.Z===z&&r.N===n);return u?P.primitive('studio-local-mass:'+z+','+n,u.me,u.e):strict(z,n);};
 const engine=S.create(()=>changed,constants);
 assert.ok(centres.length>64);
 for(const q of ['wig','RN_OES','d5n','atomic','qbp','vpn']){
   const got=run(raw,q,'affected');
   assert.equal(calls.at(-1),centres.length);
   for(const r of got.rows.filter(r=>r.affected)){
     const expected=W.qValue(engine.derive(r.Z,r.N,'new'),q);
     assert.equal(r.value,expected.v);
     assert.equal(r.sigma,expected.e??'');
   }
 }
});
