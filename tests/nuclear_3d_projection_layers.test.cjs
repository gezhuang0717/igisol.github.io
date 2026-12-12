const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,value,sigma,w\n50,60,-2,.1,1\n50,60,2,.2,3\n51,70,0,0,2\n52,80,4,.3,-1\n52,80,-6,.4,-1');
const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
p.points[0].row.overlays=['magic'];p.points[2].row.overlays=['magic'];
const planes=['xy','xz','yz'];
for(let pass=0;pass<3;pass++){
 const size=[320,600,1080][pass];
 test('independent walls, preserved picks and source, pass '+pass,()=>{
  const opt={mode:'scatter',plane:'3d',wallPlanes:planes,wallOffset:.2,overlayKeys:['magic'],wallOverlays:true};
  const baseline=R.build(p,opt,size,480),before=JSON.stringify(p);
  assert.deepEqual(baseline.wallMarksByPlane,{xy:2,xz:2,yz:2});
  for(const plane of planes){
   const s=R.build(p,{...opt,wallOverlayPlanes:planes.filter(q=>q!==plane)},size,480);
   assert.equal(s.wallMarks,4);assert.equal(s.wallMarksByPlane[plane],0);
   for(const q of planes.filter(q=>q!==plane))assert.equal(s.wallMarksByPlane[q],2);
   assert.equal(s.projectedPoints,baseline.projectedPoints);assert.equal(s.overlayMarks,baseline.overlayMarks);assert.deepEqual(s.picks,baseline.picks);
  }
  const master=R.build(p,{...opt,wallOverlays:false,wallOverlayPlanes:planes},size,480);
  assert.equal(master.wallMarks,0);assert.equal(master.overlayMarks,2);assert.equal(JSON.stringify(p),before);
 });
 test('independent colour bars and exact nuclear overlay invariance, pass '+pass,()=>{
  for(const pair of ['nz','na','za']){
   const q=C.nuclearPlane(p,pair),opt={integerAxes:[true,true,false],labels:[...C.nuclearPairs[pair],'ME'],units:['','','keV'],binMode:'unit',equalNuclear:true,overlayKeys:['magic'],heatOverlay:true,histMarkers:true};
   for(const mode of ['scatter','heat-count','heat-mean','hist3d']){
    const b={...opt,mode,plane:mode==='hist3d'?'3d':'xy',histMetric:'mean'};
    const a=R.build(q,{...b,legend:true},size,480),z=R.build(q,{...b,legend:false},size,480);
    assert.deepEqual(a.bins,z.bins);assert.deepEqual(a.colourBar,z.colourBar);
    assert.equal(a.overlayMarks,2);assert.equal(z.overlayMarks,2);
    assert.equal(a.shapes.some(x=>x.kind==='colourTitle'),true);assert.equal(z.shapes.some(x=>x.kind==='colourTitle'),false);
    assert.ok(R.svg(R.standaloneColourBar(z.colourBar,pass===1)).includes('<svg'));
    const off=R.build(q,{...b,markersOn:false,heatOverlay:false},size,480);
    assert.equal(off.overlayMarks,0);assert.deepEqual(off.bins,a.bins);
    if(a.bins.length){assert.equal(a.bins.reduce((n,x)=>n+x.count,0),5);assert.ok(a.bins.every(x=>x.x_bin_width===1&&x.y_bin_width===1));}
   }
  }
 });
 test('public settings whitelist preserves per-view choices, pass '+pass,()=>{
  const s=C.sanitizePopupSettings({source:'ame',edition:'2026','bar-xy':false,'bar-xz':true,'wall-mark-yz':false,'side-mode-xz':'hist3d',local_table:'private'}).settings;
  assert.equal(s['bar-xy'],'false');assert.equal(s['bar-xz'],'true');assert.equal(s['wall-mark-yz'],'false');assert.equal(s['side-mode-xz'],'hist3d');assert.equal(s.local_table,undefined);
 });
}
