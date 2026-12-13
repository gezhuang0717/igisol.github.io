const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const data=C.importTable(fs.readFileSync(path.join(__dirname,'../static/data/examples/nudat3/Literature_E2plus_NuDat3_78Ni_2019.csv'),'utf8'));
const key=n=>data.columns.find(c=>c.label===n).key;
const prep=C.prepare(data.rows,{keys:[key('N'),key('Z'),key('value')],limits:[[26,64],[18,42],[]],parity:'ee'});
assert.equal(prep.points.length,144);
for(const [w,h] of [[320,560],[850,620],[1440,760]])test('R12.6 actual 78Ni compact markers and shell guides '+w,()=>{
 for(const pair of ['nz','na','za'])for(const mode of ['scatter','heat-value']){
  const p=C.nuclearPlane(prep,pair),opt={mode,plane:'xy',labels:[...C.nuclearPairs[pair],'E(2₁⁺)'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,magicGuides:true,magicPoints:true,magicGuideStyle:'double',unifiedMagic:true,overlayKeys:['magic'],markerOutlineMode:'compact',size:1.8,autoMarker:true,heatOverlay:true,scientificLegend:true};
  const before=JSON.stringify(p),s=R.build(p,opt,w,h),bare=R.build(p,{...opt,magicGuides:false,magicPoints:false,overlayKeys:[],scientificLegend:false},w,h);
  assert.equal(JSON.stringify(p),before);assert.equal(s.rendered,bare.rendered);assert.deepEqual(s.bins,bare.bins);assert.deepEqual(s.colourDomain,bare.colourDomain);
  const marks=s.shapes.filter(x=>x.kind==='magicMark'||x.kind==='overlayMark');
  assert.equal(s.magicMarks,32);assert.ok(marks.length>0&&marks.every(x=>x.markerRadius<=x.baseMarkerRadius*1.13+1e-9));
  const lines=s.shapes.filter(x=>x.kind==='magicGuideLine');assert.equal(lines.length,2*s.magicGuideCount);assert.ok(lines.every(x=>x.guideStyle==='double'&&Math.abs(x.guideOffset)===1.05));
  assert.ok(s.scientificLegend.entries.some(e=>e.key==='guides'));
  assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
  const n=R.build(p,{...opt,magicZ:false},w,h);assert.ok(n.shapes.filter(x=>x.kind==='magicGuideLine').every(x=>x.nuclearAxis==='N'));
  const z=R.build(p,{...opt,magicN:false},w,h);assert.ok(z.shapes.filter(x=>x.kind==='magicGuideLine').every(x=>x.nuclearAxis==='Z'));
 }
});
test('all shell styles and marker visibility retain physical identity',()=>{
 const p=C.nuclearPlane(prep,'nz'),opt={mode:'scatter',plane:'xy',labels:['N','Z','E'],units:['','','keV'],magicGuides:true,magicPoints:true,unifiedMagic:true,overlayKeys:['magic'],markerOutlineMode:'compact'};
 const a=R.build(p,{...opt,magicGuideStyle:'solid'},850,620),b=R.build(p,{...opt,magicGuideStyle:'dashed'},850,620),c=R.build(p,{...opt,magicGuideStyle:'double'},850,620);
 assert.equal(a.magicGuideCount,b.magicGuideCount);assert.equal(a.magicGuideCount,c.magicGuideCount);assert.equal(a.shapes.filter(x=>x.kind==='magicGuideLine').length,a.magicGuideCount);assert.equal(c.shapes.filter(x=>x.kind==='magicGuideLine').length,2*a.magicGuideCount);
 const off=R.build(p,{...opt,markersOn:false},850,620);assert.equal(off.magicMarks,0);assert.equal(off.overlayMarks,0);assert.equal(off.magicGuideCount,a.magicGuideCount);assert.equal(off.rendered,a.rendered);
});
