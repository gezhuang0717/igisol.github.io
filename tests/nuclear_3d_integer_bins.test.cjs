const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js');
const d=C.importTable('Z,N,value,sigma,w\n50,66,2,.1,1\n50,67,0,0,2\n51,68,4,.2,3\n51,68,-2,.2,-1');
const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
const flags=[true,true,false],options={mode:'unit',integer:flags,scales:['linear','linear','linear']};
for(let pass=1;pass<=3;pass++){
 test('integer ticks stay integer, preserve transformed positions, pass '+pass,()=>{
 for(const [domain,scale] of [[[65.2,68.8],'linear'],[[49.5,50.5],'linear'],[[0,2.1],'log'],[[-2,2],'symlog']]){
  const ts=C.axisTicks(domain,scale,true);assert.ok(ts.length);assert.ok(ts.every(t=>Number.isInteger(t.raw)&&!t.label.includes('.')&&Math.abs(C.transform(t.raw,scale)-t.value)<1e-9));
 }
 assert.ok(C.integerColumn('c0','Z'));assert.ok(C.integerColumn('A'));assert.ok(!C.integerColumn('atomic','Atomic mass'));
 assert.ok(C.axisTicks([-.003,.009],'linear',false).some(t=>t.label.includes('.')));
 });
 test('centred integer bins and all count/weight semantics, pass '+pass,()=>{
 const bins=C.bins2D(p.points,p.domains,24,24,[0,1],'c4',options);
 assert.equal(bins.reduce((s,b)=>s+b.count,0),4);assert.equal(bins.reduce((s,b)=>s+b.weightCount,0),3);
 assert.ok(bins.every(b=>b.x_bin_mode==='integer-unit'&&b.y_bin_mode==='integer-unit'&&b.x1-b.x0===1&&b.y1-b.y0===1));
 assert.equal(bins.find(b=>b.count===2).weightedMean,4);
 const h=C.bins1D(p.points,p.domains[1],24,1,options);assert.equal(h.reduce((s,b)=>s+b.count,0),4);assert.deepEqual(h.map(b=>b.count),[1,1,2]);assert.equal(h[0].lo,65.5);
 const grouped=C.binAxis([{raw:[0]},{raw:[999]}],[0,999],24,0,{mode:'integer',integer:true,scale:'linear'});assert.equal(grouped.step,42);assert.equal(grouped.count,24);
 assert.throws(()=>C.binAxis([{raw:[0]},{raw:[999]}],[0,999],24,0,{mode:'unit',integer:true,scale:'linear'}));
 const log=C.binAxis(p.points,[1,2],24,0,{mode:'unit',integer:true,scale:'log'});assert.equal(log.mode,'uniform-transformed');
 assert.equal(C.bins2D(p.points,p.domains).reduce((s,b)=>s+b.count,0),4);
 });
}
