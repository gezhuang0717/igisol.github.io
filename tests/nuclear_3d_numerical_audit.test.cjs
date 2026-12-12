const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=1e-12*Math.max(1,Math.abs(expected)),`${actual} != ${expected}`);

test('analytical four-record example aggregates the omitted raw coordinate in every plane',()=>{
 const data=C.importTable('Z,N,value,sigma,w\n50,66,1,.1,1\n50,66,9,.2,3\n51,67,99,.3,\n51,67,999,.4,-1');
 const p=C.prepare(data.rows,{keys:['c0','c1','c2'],scales:['linear','linear','log']});
 const before=JSON.stringify(p);
 const xy=C.bins2D(p.points,p.domains,2,2,[0,1],'c4');
 assert.deepEqual(xy.map(b=>b.count),[2,2]);
 assert.deepEqual(xy.map(b=>b.mean),[5,549]);
 assert.deepEqual(xy.map(b=>b.sum),[10,1098]);
 assert.deepEqual(xy.map(b=>b.median),[5,549]);
 close(xy[0].std,Math.sqrt(32));close(xy[1].std,Math.sqrt(405000));
 assert.equal(xy[0].weightedMean,7);assert.equal(xy[0].weightCount,2);
 assert.equal(xy[1].weightedMean,null);assert.equal(xy[1].weightCount,0);
 for(const [axes,expected] of [[[0,2],[66,67]],[[1,2],[50,51]]]){
  const b=C.bins2D(p.points,p.domains,2,2,axes,'c4');
  assert.deepEqual(b.map(x=>x.count),[2,2]);assert.deepEqual(b.map(x=>x.mean),expected);
 }
 for(const pair of ['nz','na','za']){
  const q=C.nuclearPlane(p,pair),scene=R.build(q,{mode:'hist3d',histMetric:'mean',binMode:'unit',integerAxes:[true,true,false],scales:['linear','linear','log'],equalNuclear:true,labels:[...C.nuclearPairs[pair],'Energy'],units:['','','keV']});
  assert.deepEqual(scene.bins.map(b=>b.height),[5,549]);
  assert.ok(scene.bins.every(b=>b.x_bin_width===1&&b.y_bin_width===1));
  assert.deepEqual(scene.heightDomain,[0,549]);
 }
 assert.equal(JSON.stringify(p),before);
});

test('unit-cell binning with true zero heights distinguishes a missing sample deviation',()=>{
 const d=C.importTable('Z,N,value\n50,66,-2\n50,66,2\n50,67,0');
 const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
 const options={mode:'hist3d',integerAxes:[true,true,false],binMode:'unit'};
 const mean=R.build(p,{...options,histMetric:'mean'}),std=R.build(p,{...options,histMetric:'std'});
 assert.deepEqual(mean.bins.map(b=>b.height),[0,0]);assert.equal(mean.rendered,2);assert.equal(mean.missingHeight,0);
 close(std.bins[0].height,Math.sqrt(8));assert.equal(std.bins[1].height,null);assert.equal(std.rendered,1);assert.equal(std.missingHeight,1);
 assert.equal(std.bins.reduce((s,b)=>s+b.count,0),3);
});
