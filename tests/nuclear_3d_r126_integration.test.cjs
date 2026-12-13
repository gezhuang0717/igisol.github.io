const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),W=require('../static/js/nuclear-studio-workspace.js');
const root=path.join(__dirname,'../static/data');
test('complete immutable evaluations: every record, source line and CSV/TXT round trip',()=>{
 for(const [name,spec] of Object.entries(W.evaluationSources)){
  const raw=fs.readFileSync(path.join(root,spec.raw),'utf8'),lines=raw.split(/\r?\n/),t=W.evaluatedTable(raw,name);
  assert.equal(t.rows.length,spec.rows);
  assert.ok(t.rows.every(r=>lines[r.source_line-1]===r.raw_line&&r.A===r.Z+r.N));
  assert.equal(new Set(t.rows.map(r=>r.measurement_id)).size,spec.rows);
  const a=C.readTable(t.text),b=C.readTable(W.table(a.header,a.rows,'\t'));
  assert.deepEqual(a,b);assert.equal(C.importTable(t.text).rows.length,spec.rows);
  const li=t.rows.find(r=>r.Z===3&&r.N===8);
  if(spec.kind==='rct1')assert.equal(C.measurement(li.value,li.sigma).v,369.28);
  if(spec.kind==='rct2')assert.equal(C.measurement(li.value,li.sigma).v,395.69);
  if(spec.kind==='mass')assert.equal(li['Atomic mass [u]'],'11.043723581');
  if(spec.kind==='nubase'){
   assert.equal(li['Half-life [s]'],'0.00875');
   const ag=t.rows.filter(r=>r.Z===47&&r.A===94);
   assert.equal(ag.length,3);assert.equal(new Set(ag.map(r=>r.source_state_index)).size,3);
  }
 }
});
const d=C.importTable('Z,N,A,nuclide,state,value,sigma,aux\n3,6,9,9Li,g,-10,0.2,100\n3,8,11,11Li,g,369.28,0.64,4\n3,8,11,11Li,m,400,?,8\n4,8,12,12Be,g,1000,1,\n');
const p=C.prepare(d.rows,{keys:['c1','c0','c5'],colourKey:'c7'});
const opt={mode:'hist3d',plane:'3d',labels:['N','Z','S2n'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',histMetric:'mean',colourLabel:'Auxiliary',legendSourceText:'Synthetic regression input'};
for(const [w,h] of [[320,560],[960,760],[1440,900]])test('independent scientific key and binned colour column '+w,()=>{
 for(const mode of ['hist3d','heat-mean','heat-value']){
  const o={...opt,mode,plane:mode==='hist3d'?'3d':'xy'};
  const a=R.build(p,{...o,binColourMode:'statistic'},w,h),b=R.build(p,{...o,binColourMode:'mean'},w,h),c=R.build(p,{...o,binColourMode:'single'},w,h);
  const scientific=s=>s.bins.map(x=>[x.count,x.value,x.mean,x.height]);
  assert.deepEqual(scientific(a),scientific(b));assert.deepEqual(scientific(b),scientific(c));
  assert.ok(b.bins.some(x=>x.colour_value===6));assert.ok(c.bins.some(x=>x.count===2&&x.colour_value===null));
  assert.equal(b.colourBar.title,'Mean · Auxiliary');
  const k=R.build(p,{...o,binColourMode:'mean',scientificLegend:true},w,h);
  assert.deepEqual(k.bins,b.bins);assert.deepEqual(k.picks,b.picks);assert.deepEqual(k.shapes,b.shapes);
  assert.ok(k.height>b.height&&k.scientificLegend.top===b.height);
  assert.match(R.svg(k),/data-scientific-legend="true"/);assert.doesNotMatch(R.svg(k),/\b(?:NaN|Infinity|undefined)\b/);
  assert.equal(R.hitTest(k,w/2,k.height-1),null);
  const hidden=R.build(p,{...o,binColourMode:'mean',scientificLegend:true,legend:false},w,h);
  assert.ok(hidden.scientificLegend&&hidden.colourBar);
 }
});
test('compact uncertainty notation preserves signed values, exact coordinates and known errors',()=>{
 assert.equal(C.smartUncertainty(C.datum(-3,null)),'-3');
 assert.equal(C.smartUncertainty(C.datum(3,0),'plusminus',true,true),'3');
 assert.equal(C.smartUncertainty(C.datum(-3,.2)),'-3 ± 0.2');
 assert.equal(C.smartUncertainty(C.datum(3,.2),'parentheses'),'3.0(2)');
});
test('public settings retain explicit controls, never local rows',()=>{
 const s=C.sanitizePopupSettings({source:'example:NUBASE2026_all_states.csv',scientificLegend:true,legendErrors:false,markerOutlineMode:'double',magicGuideStyle:'double',binColourMode:'single',smartUncertainty:true,local_table:'private'}).settings;
 assert.equal(s.source,'example:NUBASE2026_all_states.csv');assert.equal(s.scientificLegend,'true');assert.equal(s.legendErrors,'false');
 assert.equal(s.markerOutlineMode,'double');assert.equal(s.magicGuideStyle,'double');assert.equal(s.binColourMode,'single');assert.equal(s.smartUncertainty,'true');assert.equal(s.local_table,undefined);
});
