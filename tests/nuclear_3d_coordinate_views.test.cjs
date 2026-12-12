const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,value,sigma,w\n50,66,-2,0.1,1\n50,66,2,0.2,3\n50,67,0,0,2\n51,68,4,0.3,-1\n51,68,-6,0.4,-1');
const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
p.points[0].row.overlays=['magic'];p.points[2].row.overlays=['magic'];
for(let pass=0;pass<3;pass++){
test('N/Z, N/A, Z/A exact coordinate identity and unit bins '+pass,()=>{
 const before=JSON.stringify(p);
 for(const q of ['nz','na','za']){
  const a=C.nuclearPlane(p,q),pair=C.nuclearPairs[q];assert.equal(a.points.length,5);assert.equal(a.planeExcluded,0);
  for(const [i,x] of a.points.entries()){assert.equal(x.row,p.points[i].row);assert.deepEqual(x.raw,[x.row[pair[0]],x.row[pair[1]],p.points[i].raw[2]]);}
  const b=C.bins2D(a.points,a.domains,24,24,[0,1],'c4',{mode:'unit',integer:[true,true,false],scales:['linear','linear','linear']});
  assert.equal(b.reduce((s,x)=>s+x.count,0),5);assert.ok(b.every(x=>x.x_bin_width===1&&x.y_bin_width===1));
 }
 assert.equal(JSON.stringify(p),before);
 const broken={...p,points:[...p.points,{...p.points[0],row:{...p.points[0].row,A:999}}]};assert.equal(C.nuclearPlane(broken,'na').planeExcluded,1);
});
test('signed histogram columns, missing heights, floor overlays and colourbar metadata '+pass,()=>{
 for(const pair of ['nz','na','za']){
  const a=C.nuclearPlane(p,pair);
  for(const metric of Object.keys(C.histogramMetrics)){
   const s=R.build(a,{mode:'hist3d',histMetric:metric,binMode:'unit',integerAxes:[true,true,false],labels:[...C.nuclearPairs[pair],'ME'],units:['','','keV'],weightKey:'c4',histTiles:true,histMarkers:true,overlayKeys:['magic'],legend:pass!==1},[320,600,960][pass],480);
   assert.equal(s.bins.reduce((n,b)=>n+b.count,0),5);
   assert.equal(s.overlayMarks,2);assert.equal(s.histMetric,metric);
   assert.ok(s.heightDomain[0]<=0&&s.heightDomain[1]>=0);
   assert.ok(s.bins.every(b=>b.height===null||Number.isFinite(b.height)));
   if(metric==='weightedMean'){assert.equal(s.missingHeight,1);assert.equal(s.bins.find(b=>b.count===2&&b.weightCount===2).height,1);}
   if(metric==='std')assert.equal(s.missingHeight,1);
   if(metric==='mean')assert.ok(s.bins.some(b=>b.height<0));
   assert.ok(s.colourBar);assert.equal(s.shapes.some(x=>x.kind==='colourTitle'),pass!==1);
   assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
   for(const vertical of [false,true]){const bar=R.standaloneColourBar(s.colourBar,vertical);assert.ok(bar.ticks.length>0);assert.doesNotMatch(R.svg(bar),/\b(?:NaN|Infinity|undefined)\b/);}
  }
 }
});
test('arbitrary histogram base, detached projection walls, independent markers '+pass,()=>{
 const a=R.build(p,{mode:'hist3d',histBase:'xz',histMetric:'mean',labels:['Z','N','ME']});assert.deepEqual(a.axisOrder,[0,2,1]);assert.equal(a.bins.reduce((n,b)=>n+b.count,0),5);
 const base=R.build(p,{mode:'scatter',plane:'3d'}),wall=R.build(p,{mode:'scatter',plane:'3d',wallPlanes:['xy','xz','yz'],wallOffset:.2,wallPoints:false,overlayKeys:['magic'],wallOverlays:true,points:false,markersOn:false});
 assert.equal(wall.projectedPoints,0);assert.equal(wall.wallMarks,6);assert.equal(wall.overlayMarks,0);assert.equal(base.rendered,wall.rendered);assert.equal(wall.picks.length,0);
 const d=[[0,10],[2,12],[-5,5]];assert.deepEqual(C.projectToPlane([1,3,0],d,'xy',.2),[1,3,-7]);assert.deepEqual(C.wallDomains(d,['xy','yz'],.2),[[-2,10],[2,12],[-7,5]]);assert.deepEqual(d,[[0,10],[2,12],[-5,5]]);
});
}
