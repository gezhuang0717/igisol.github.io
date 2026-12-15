const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,value,sigma,w\n50,66,2,.1,1\n50,67,0,0,2\n51,68,4,.2,3\n51,68,-2,.2,-1'),p=C.prepare(d.rows,{keys:['c0','c1','c2']});
const modes=['scatter','lines','stems','surface','wireframe','hist3d','heat-count','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','hist1d'];
for(const width of [300,480,1000])test('all styles and planes: margins, integer axes and counts at '+width,()=>{
 for(const mode of modes)for(const plane of ['3d','xy','xz','yz']){
  const s=R.build(p,{mode,plane,integerAxes:[true,true,false],binMode:'unit',labels:['Proton number','Neutron number','Mass excess'],units:['','','keV'],margin:.065,wallPlanes:['xy','xz'],title:'Mass excess · AME full precision comparison example',weightKey:'c4'},width,Math.max(340,width*.7));
  assert.ok(s.rendered>0);assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
  const ts=s.shapes.filter(q=>q.type==='text');for(const t of ts){assert.ok(t.bounds.x0>=0&&t.bounds.y0>=0&&t.bounds.x1<=s.width&&t.bounds.y1<=s.height);if(t.integer)assert.ok(Number.isInteger(t.raw));}
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){const a=ts[i].bounds,b=ts[j].bounds;assert.ok(!(a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0),'overlapping label bounds');}
  if(s.bins.length)assert.equal(s.bins.reduce((a,b)=>a+b.count,0),p.points.length);
 }
});
test('wall projection guides do not change picks or scientific exports',()=>{const a=R.build(p,{mode:'scatter'}),b=R.build(p,{mode:'scatter',wallPlanes:['xy','xz','yz']});assert.equal(a.picks.length,b.picks.length);assert.equal(a.rendered,b.rendered);assert.ok(b.shapes.length>a.shapes.length);});

test('exact overlay locations are independent and countable',()=>{
 const points=p.points.map((q,i)=>({...q,row:{...q.row,overlays:i===0?['magic']:[]}})),prep={...p,points};
 const a=R.build(prep,{mode:'scatter',plane:'xy',overlayKeys:['magic']}),b=R.build(prep,{mode:'scatter',plane:'xy',overlayKeys:['magic'],markersOn:false});
 assert.equal(a.overlayMarks,1);assert.equal(b.overlayMarks,0);assert.equal(a.picks.length,b.picks.length);
 const wall=R.build(prep,{mode:'scatter',plane:'3d',overlayKeys:['magic'],wallPlanes:['xz','yz'],markersOn:false,wallOverlays:true});
 assert.equal(wall.overlayMarks,0);assert.equal(wall.wallMarks,2);assert.equal(wall.projectedPoints,points.length*2);
 const heat=R.build(prep,{mode:'heat-count',plane:'xy',overlayKeys:['magic'],heatOverlay:true});assert.equal(heat.overlayMarks,1);assert.equal(heat.bins.reduce((a,b)=>a+b.count,0),points.length);
});

test('R13.9.3 main geometry is independent of wall projections and scientific bins',()=>{
 const opts={mode:'hist3d',plane:'3d',binMode:'unit',integerAxes:[true,true,false],wallPlanes:['xy','xz','yz'],histMetric:'value'};
 // The first two records have distinct nuclear coordinates; all four are retained.
 const a=R.build(p,{...opts,mainGeometry:true},800,600);
 const b=R.build(p,{...opts,mainGeometry:false},800,600);
 assert.ok(a.shapes.some(s=>s.kind==='columnFace'));
 assert.ok(!b.shapes.some(s=>s.kind==='columnFace'));
 assert.equal(a.projectedPoints,b.projectedPoints);
 assert.ok(b.projectedPoints>0);
 assert.deepEqual(a.bins,b.bins);
 assert.equal(a.rendered,b.rendered);
});
