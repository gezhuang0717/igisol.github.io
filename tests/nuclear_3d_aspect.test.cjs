const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
// Deliberately unequal N and Z spans; one zero height, one signed value, one repeated coordinate.
const d=C.importTable('Z,N,value,sigma,w\n50,60,-2,.1,1\n50,60,2,.2,3\n51,70,0,0,2\n52,80,4,.3,-1\n52,80,-6,.4,-1');
const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8*Math.max(1,Math.abs(x),Math.abs(y)),x+' != '+y);
for(let pass=0;pass<3;pass++){
 test('square exact lattice cells in all nuclear coordinate views, pass '+pass,()=>{
  const before=JSON.stringify(p);
  for(const name of ['nz','na','za']){
   const q=C.nuclearPlane(p,name),base={labels:[...C.nuclearPairs[name],'ME'],units:['','','keV'],integerAxes:[true,true,false],scales:['linear','linear','linear'],binMode:'unit',plane:'xy',weightKey:'c4'};
   for(const mode of ['heat-count','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','heat-sum']){
    const on=R.build(q,{...base,mode,equalNuclear:true},[320,600,1080][pass],480),off=R.build(q,{...base,mode,equalNuclear:false},[320,600,1080][pass],480);
    assert.ok(on.layout.equalNuclear);assert.equal(off.layout.equalNuclear,false);near(...on.layout.unitPixels);
    assert.deepEqual(on.bins,off.bins);assert.equal(on.bins.reduce((s,b)=>s+b.count,0),5);
    assert.ok(on.bins.every(b=>b.x_bin_width===1&&b.y_bin_width===1));
    assert.deepEqual(on.colourBar,off.colourBar);
    assert.doesNotMatch(R.svg(on),/\b(?:NaN|Infinity|undefined)\b/);
   }
   for(const metric of Object.keys(C.histogramMetrics)){
    const a=R.build(q,{...base,mode:'hist3d',histMetric:metric,equalNuclear:true},[320,600,1080][pass],480),b=R.build(q,{...base,mode:'hist3d',histMetric:metric,equalNuclear:false},[320,600,1080][pass],480);
    assert.ok(a.layout.equalNuclear);assert.deepEqual(a.bins,b.bins);assert.deepEqual(a.heightDomain,b.heightDomain);
    const [x,y,z]=a.layout.displayDomains;near(x[1]-x[0],y[1]-y[0]);assert.deepEqual(z,a.heightDomain);
    assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
   }
  }
  assert.equal(JSON.stringify(p),before);
 });
 test('display-domain padding is independent of binning, log scales and physical height, pass '+pass,()=>{
  const dom=[[0,10],[0,2],[-7,5]],raw=JSON.stringify(dom),axes=R.equalNuclearAxes(dom,[0,1,2],[true,true,false],['linear','linear','linear'],true);
  assert.deepEqual(axes,[0,1]);assert.deepEqual(R.equalNuclearAxes(dom,[0,1,2],[true,true,false],['linear','log','linear'],true),[0]);
  assert.deepEqual(R.equalDisplayDomains(dom,axes),[[0,10],[-4,6],[-7,5]]);assert.equal(JSON.stringify(dom),raw);
  const a=R.equalAspectFrame({x:10,y:20,w:200,h:180},[0,10],[0,2]);near(a.w/10,a.h/2);near(a.x+a.w/2,110);near(a.y+a.h/2,110);
  const q=C.nuclearPlane(p,'nz');const on=R.build(q,{mode:'scatter',plane:'3d',labels:['N','Z','ME'],integerAxes:[true,true,false],equalNuclear:true,wallPlanes:['xy','xz','yz'],wallOffset:.2},720,500);
  assert.equal(on.projectedPoints,15);assert.equal(on.rendered,5);assert.ok(on.layout.equalNuclear);
 });
 test('histogram floor overlays obey their explicit marker switch, pass '+pass,()=>{
  const q=C.nuclearPlane(p,'nz');q.points[0].row.overlays=['magic'];
  const options={mode:'hist3d',histMarkers:true,integerAxes:[true,true,false],binMode:'unit',overlayKeys:['magic'],equalNuclear:true};
  assert.equal(R.build(q,{...options,markersOn:false}).overlayMarks,0);
  assert.equal(R.build(q,{...options,markersOn:true}).overlayMarks,1);
 });
}
