const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,value,sigma\n50,66,-2,0.1\n50,67,0,0\n51,66,2,0.2\n51,67,200,0.3');
const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
const opts={labels:['Z','N','ME'],units:['','','keV'],integerAxes:[true,true,false],scales:['linear','linear','linear'],camera:{az:-30,el:22,zoom:1},mode:'hist3d',histMetric:'value',binMode:'unit',legend:true,axes:true,points:true};
test('column display scales retain raw statistic and independent count',()=>{
 const b=[{value:-2},{value:0},{value:2},{value:200},{value:null}];
 const lin=C.histogramHeight(b,'value'),log=C.histogramHeight(b,'value','log'),sym=C.histogramHeight(b,'value','symlog');
 assert.deepEqual(lin.domain,[-2,200]);assert.equal(log.valid,2);assert.equal(log.invalidScale,2);assert.equal(log.missing,3);assert.ok(log.rawBaseline>0&&log.rawBaseline<2);
 assert.equal(sym.valid,4);assert.ok(sym.domain[0]<0&&sym.domain[1]>0);
 const original=JSON.stringify(p);
 for(const scale of ['linear','log','symlog']){
  const s=R.build(p,{...opts,histHeightScale:scale},960,620);
  assert.equal(s.bins.reduce((n,x)=>n+x.count,0),4);
  assert.deepEqual(s.bins.map(x=>x.height).sort((a,b)=>a-b),[-2,0,2,200]);
  assert.equal(s.rendered,scale==='log'?2:4);
  assert.equal(s.invalidLogHeight,scale==='log'?2:0);
  assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
 }
 assert.equal(JSON.stringify(p),original);
});
test('independent point-label suppression does not remove markers or points',()=>{
 const o={...opts,mode:'scatter',plane:'xy',highlightNuclide:'116Sn',highlightLabel:true,nuclideLabels:true,labelNames:true,labelValues:true,labelsVisible:true,selected:p.points[0].row.id,magicPoints:true};
 const a=R.build(p,o,1000,700),b=R.build(p,{...o,pointLabelsEnabled:false},1000,700);
 assert.ok(a.pointLabels>0);assert.equal(b.pointLabels,0);assert.equal(b.rendered,a.rendered);assert.equal(b.highlightMarks,a.highlightMarks);assert.equal(b.magicMarks,a.magicMarks);
});
test('publication axis caption does not change physical axes, source or bin values',()=>{
 const a=R.build(p,{...opts,mode:'scatter',plane:'xy'},1000,700),b=R.build(p,{...opts,mode:'scatter',plane:'xy',axisCaptions:['Protons','Neutrons','Mass excess']},1000,700);
 const s=R.svg(b);assert.match(s,/Protons/);assert.match(s,/Neutrons/);assert.equal(b.rendered,a.rendered);assert.deepEqual(b.layout.equalAxes,a.layout.equalAxes);
});

test('custom captions on all projection walls preserve scientific bins and rendering',()=>{
 for(const mode of ['scatter','hist3d'])for(const scale of ['linear','log','symlog']){
  const o={...opts,mode,plane:'3d',wallPlanes:['xy','xz','yz'],wallLabels:true,axisCaptions:['Protons','Neutrons','Mass excess'],histHeightScale:scale};
  const a=R.build(p,o,1100,800),b=R.build(p,{...o,axisCaptions:undefined},1100,800);
  assert.deepEqual(a.bins,b.bins);assert.equal(a.rendered,b.rendered);assert.equal(a.projectedPoints,b.projectedPoints);assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
 }
});
