const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,state,value,sigma\n28,50,78,78Ni,g,2600,33\n28,48,76,76Ni,g,1000,20\n29,51,80,80Cu,g,0,0\n30,52,82,82Zn,m,-600,10\n32,55,87,87Ge,g,1100,?');
d.rows[0].overlays=['magic'];d.rows[1].overlays=['magic'];
const p=C.prepare(d.rows,{keys:['c1','c0','c5']});
for(const pair of ['nz','na','za'])for(const width of [320,850,1440])for(const mode of ['scatter','heat-value'])test('R11.3 '+pair+' '+width+' '+mode,()=>{
 const q=C.nuclearPlane(p,pair),opt={mode,plane:'xy',labels:[...C.nuclearPairs[pair],'Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,highlightNuclide:'78Ni',magicGuides:true,magicPoints:true,nuclideLabels:true,labelValues:true,labelBudget:3,overlayKeys:['magic'],heatOverlay:true};
 const before=JSON.stringify(q),on=R.build(q,opt,width,620),off=R.build(q,{...opt,magicPoints:false,markersOn:false,nuclideLabels:false,highlightLabel:false,magicGuideLabels:false,tickLabels:false},width,620);
 assert.equal(JSON.stringify(q),before);assert.equal(on.rendered,off.rendered);assert.deepEqual(on.bins,off.bins);assert.deepEqual(on.colourDomain,off.colourDomain);assert.equal(on.highlightMarks,1);assert.equal(off.highlightMarks,1);
 assert.equal(on.overlayMarks,2);assert.equal(off.overlayMarks,0);assert.equal(on.magicMarks,2);assert.equal(off.magicMarks,0);assert.ok(on.magicGuideCount>0);assert.equal(on.magicGuideCount,off.magicGuideCount);
 assert.ok(on.pointLabels>0);assert.ok(on.pointLabels<=11);assert.equal(off.pointLabels,0);assert.ok(on.shapes.some(x=>x.kind==='axisTick'));assert.ok(!off.shapes.some(x=>x.kind==='axisTick'));assert.ok(!off.shapes.some(x=>x.kind==='magicGuide'));
 if(pair==='na')assert.ok(on.shapes.some(x=>x.kind==='magicGuideLine'&&x.nuclearAxis==='Z'&&x.a[0]!==x.b[0]&&x.a[1]!==x.b[1]));
 if(pair==='za')assert.ok(on.shapes.some(x=>x.kind==='magicGuideLine'&&x.nuclearAxis==='N'&&x.a[0]!==x.b[0]&&x.a[1]!==x.b[1]));
 const labels=on.shapes.filter(x=>['highlight','nuclideLabel','selectedPointLabel'].includes(x.kind));
 for(const a of labels)for(const b of labels)if(a!==b)assert.ok(a.bounds.x1<=b.bounds.x0||a.bounds.x0>=b.bounds.x1||a.bounds.y1<=b.bounds.y0||a.bounds.y0>=b.bounds.y1);
 assert.doesNotMatch(R.svg(on),/\b(?:NaN|Infinity|undefined)\b/);
});
test('heatmap master marker switch and selected identity; no automatic generic-axis magic guides',()=>{
 const q=C.nuclearPlane(p,'nz'),opt={mode:'heat-value',plane:'xy',labels:['N','Z','E'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',magicPoints:true,magicGuides:true,overlayKeys:['magic'],heatOverlay:true,selected:q.points[0].row.id,nuclideLabels:false,labelValues:true};
 const a=R.build(q,opt,850,620),b=R.build(q,{...opt,markersOn:false},850,620),c=R.build(q,{...opt,labels:['X','Y','E']},850,620);
 assert.equal(b.overlayMarks,0);assert.equal(b.magicMarks,0);assert.equal(c.magicGuideCount,0);assert.equal(c.magicMarks,0);assert.ok(a.shapes.some(x=>x.kind==='selectedMark'));assert.ok(b.shapes.some(x=>x.kind==='selectedMark'));
 assert.ok(a.shapes.some(x=>x.kind==='selectedPointLabel'&&x.text.includes('2600')&&x.text.includes('33')));
});

test('real 78Ni regional 2D chart: selected source value survives every viewport and plane',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const data=C.importTable(fs.readFileSync(path.join(__dirname,'../static/data/examples/nudat3/Literature_E2plus_NuDat3_78Ni_2019.csv'),'utf8'));
 const key=n=>data.columns.find(c=>c.label===n).key,prep=C.prepare(data.rows,{keys:[key('N'),key('Z'),key('value')],limits:[[26,64],[18,42],[]],parity:'ee'});
 assert.equal(prep.points.length,144);
 for(const [w,h] of [[320,560],[850,620],[1440,760]])for(const pair of ['nz','na','za'])for(const mode of ['scatter','heat-value']){
  const q=C.nuclearPlane(prep,pair),opt={mode,plane:'xy',labels:[...C.nuclearPairs[pair],'E(2₁⁺)'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,magicGuides:true,magicPoints:true,nuclideLabels:true,labelValues:true,labelBudget:18,highlightNuclide:'78Ni',font:12,size:2.4,autoMarker:true,palette:'plasma',margin:.03};
  const s=R.build(q,opt,w,h),bare=R.build(q,{...opt,markersOn:false,magicPoints:false,nuclideLabels:false,highlightLabel:false,tickLabels:false,magicGuideLabels:false},w,h),hit=s.shapes.find(a=>a.kind==='highlight');
  assert.equal(s.highlightMarks,1);assert.equal(s.magicMarks,32);assert.ok(s.pointLabels>0);assert.ok(hit&&hit.withValue&&hit.text.includes('2600')&&hit.text.includes('33'),w+' '+pair+' '+mode+' highlight missing');
  assert.equal(s.rendered,bare.rendered);assert.deepEqual(s.bins,bare.bins);assert.deepEqual(s.colourDomain,bare.colourDomain);
 }
});
