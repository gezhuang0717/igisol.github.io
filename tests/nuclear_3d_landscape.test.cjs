const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3'),name='Literature_E2plus_NuDat3_78Ni_2019.csv';
const read=n=>fs.readFileSync(path.join(folder,n),'utf8');
test('the 78Ni literature example is an append-only, explicitly attributed extension',()=>{
 const original=C.readTable(read('NuDat3_E2plus_first.csv')),derived=C.readTable(read(name));
 assert.equal(original.rows.length,666);assert.equal(derived.rows.length,667);
 assert.deepEqual(derived.header.slice(0,original.header.length),original.header);
 assert.deepEqual(derived.rows.slice(0,666).map(r=>r.slice(0,original.header.length)),original.rows);
 const d=C.importTable(read(name)),n=d.rows.filter(r=>r.Z===28&&r.N===50);
 assert.equal(n.length,1);const value=d.columns.find(c=>c.label==='value').key;
 assert.equal(n[0].values[value].v,2600);assert.equal(n[0].values[value].s,33);
 assert.equal(n[0].reference,'https://doi.org/10.1038/s41586-019-1155-x');
});
const data=C.importTable('Z,N,A,nuclide,value,sigma,w\n28,50,78,78Ni,2600,33,1\n28,48,76,76Ni,1000,20,1\n28,48,76,76Ni,1200,30,2\n29,51,80,80Cu,0,0,1\n30,52,82,82Zn,-600,10,1');
const p=C.prepare(data.rows,{keys:['c1','c0','c4']});
for(const width of [320,850,1440])test('three physical planes: fitted geometry and single-cell source values at '+width,()=>{
 for(const pair of ['nz','na','za']){
  const q=C.nuclearPlane(p,pair);
  const o={mode:'hist3d',histMetric:'value',integerAxes:[true,true,false],labels:[...C.nuclearPairs[pair],'Energy'],units:['','','keV'],binMode:'unit',equalNuclear:true,highlightNuclide:'78Ni',zAspect:.85};
  for(const mode of ['scatter','heat-value','hist3d']){
   const a=R.build(q,{...o,mode,plane:mode==='hist3d'?'3d':'xy'},width,560),b=R.build(q,{...o,mode,plane:mode==='hist3d'?'3d':'xy',legend:false},width,560);
   assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);assert.deepEqual(a.bins,b.bins);
   if(mode==='scatter'){assert.ok(Math.max(a.layout.fitFraction.x,a.layout.fitFraction.y)>.999);continue;}
   assert.equal(a.bins.reduce((s,x)=>s+x.count,0),5);assert.ok(a.bins.every(x=>x.x_bin_width===1&&x.y_bin_width===1));
   assert.ok(a.bins.some(x=>x.value===2600&&x.single_sigma===33));assert.ok(a.bins.some(x=>x.count===2&&x.value===null));
   assert.ok(a.bins.some(x=>x.value===0));assert.ok(a.bins.some(x=>x.value===-600));
   if(mode==='hist3d'){assert.ok(a.bins.some(x=>x.height===2600&&x.height_sigma===33));assert.ok(a.bins.some(x=>x.height===null&&x.count===2));assert.ok(a.shapes.some(x=>x.kind==='highlight'));}
  }
 }
});
test('positive elevation exposes the top face, aspect padding does not reduce a physical projection',()=>{
 const domains=[[0,10],[0,2],[0,5]],cam={az:0,el:30,zoom:1};
 assert.ok(C.project([5,1,5],domains,cam,100,100).depth<C.project([5,1,0],domains,cam,100,100).depth);
 const equal=R.equalDisplayDomains(domains,[0,1]),P=R.fittedProjection(equal,cam,{x:10,y:10,w:500,h:200},'xy',domains);
 assert.ok(Math.abs((P([10,0,0]).x-P([0,0,0]).x)/10-(P([0,0,0]).y-P([0,2,0]).y)/2)<1e-10);
 assert.ok(Math.abs(P([10,0,0]).x-P([0,0,0]).x-500)<1e-8);
});

// R11.2.1: exterior-axis geometry and readable continuous colour scale.
for(const width of [320,850,1440])test('all three exterior coordinate names and colour endpoints at '+width,()=>{
 for(const pair of ['nz','na','za']){
  const q=C.nuclearPlane(p,pair),opt={mode:'hist3d',histMetric:'value',labels:[...C.nuclearPairs[pair],'Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,camera:{az:-30,el:22,zoom:1},zAspect:.7};
  const scene=R.build(q,opt,width,620),hidden=R.build(q,{...opt,legend:false},width,620);
  assert.deepEqual(scene.bins,hidden.bins);assert.equal(scene.layout.exteriorAxes.length,3);
  assert.equal(new Set(scene.shapes.filter(x=>x.kind==='axisName').map(x=>x.axis)).size,3);
  const key=R.standaloneColourBar(scene.colourBar);assert.equal(key.ticks[0].raw,scene.colourBar.domain[0]);assert.equal(key.ticks.at(-1).raw,scene.colourBar.domain[1]);assert.ok(key.ticks.length>=3);
  assert.doesNotMatch(R.svg(scene),/\\b(?:NaN|Infinity|undefined)\\b/);
 }
});
