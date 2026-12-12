const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js');
const fixture='Z,N,value,sigma,w\n50,66,-2,0.1,1\n50,66,2,0.2,3\n51,67,0,0.3,-1\n52,68,4,0.4,2\n52,69,,0.4,2';
const d=C.importTable(fixture),p=C.prepare(d.rows,{keys:['c1','c0','c2']});
for(let pass=1;pass<=3;pass++){
 test('exact 1×1 cell boundaries, duplicate state policy and signed/zero values '+pass,()=>{
 const before=JSON.stringify(p),bs=C.bins2D(p.points,p.domains,2,2,[0,1],'c4',{mode:'unit',scales:['linear','linear','linear']});
 assert.deepEqual(C.nuclearAxes(p.points),['N','Z']);assert.equal(bs.length,3);assert.equal(bs.reduce((n,b)=>n+b.count,0),4);
 assert.ok(bs.every(b=>b.x1-b.x0===1&&b.y1-b.y0===1&&b.x_bin_mode==='integer-unit'));
 const b=bs.find(b=>b.count===2),z=bs.find(b=>b.mean===0&&b.count===1);
 assert.equal(b.x0,65.5);assert.equal(b.y0,49.5);assert.equal(C.binMetric(b,'unique'),null);assert.equal(C.binMetric(b,'mean'),0);assert.equal(C.binMetric(b,'weightedMean'),1);assert.equal(C.binMetric(b,'count'),2);assert.equal(b.unique_sigma,null);assert.equal(z.unique_sigma,.3);assert.equal(C.binMetric(z,'unique'),0);assert.equal(JSON.stringify(p),before);
 assert.equal(C.nuclearAxes(p.points,['log','linear','linear']),null);
 const reverse=C.prepare(d.rows,{keys:['c0','c1','c2']});assert.deepEqual(C.nuclearAxes(reverse.points),['Z','N']);
 const bad=C.prepare(d.rows,{keys:['c2','c0','c1']});assert.equal(C.nuclearAxes(bad.points),null);
 assert.throws(()=>C.bins2D(p.points,p.domains,2,2,[0,1],'',{mode:'unit',scales:['log','linear','linear']}),/linear/);
 const nonint=C.prepare(C.importTable('x,y,z\n1.2,3,4\n2,3,4').rows,{keys:['c0','c1','c2']});assert.throws(()=>C.bins2D(nonint.points,nonint.domains,2,2,[0,1],'',{mode:'unit'}),/integer/);
 assert.equal(C.bins1D(p.points,p.domains[0],24,0,{mode:'unit'}).reduce((a,b)=>a+b.count,0),4);
 const grouped=C.bins2D(p.points,p.domains,2,2,[0,1],'',{mode:'grouped'});assert.equal(grouped.reduce((a,b)=>a+b.count,0),4);assert.ok(grouped.every(b=>Number.isInteger(b.x_bin_width)));
 });
 test('offset projections preserve selected data and axis coordinates '+pass,()=>{
 const dom=[[0,10],[2,4],[-5,5]],raw=[3,3,-2],before=JSON.stringify(dom),planes=C.projectionPlanes(dom,['xy','xz','yz','bogus'],.2,'lower');
 assert.equal(planes.length,3);assert.deepEqual(C.projectToPlane(raw,planes[0]),[3,3,-7]);assert.deepEqual(C.projectToPlane(raw,planes[1]),[3,1.6,-2]);assert.deepEqual(C.projectToPlane(raw,planes[2]),[-2,3,-2]);
 assert.deepEqual(C.projectionFitBounds(dom,planes),[[-2,10],[1.6,4],[-7,5]]);assert.equal(JSON.stringify(dom),before);assert.deepEqual(raw,[3,3,-2]);
 const upper=C.projectionPlanes(dom,['xy'],.2,'upper');assert.equal(upper[0].position,7);
 assert.deepEqual(C.projectionPlanes(dom,[],.2),[]);
 });
}
