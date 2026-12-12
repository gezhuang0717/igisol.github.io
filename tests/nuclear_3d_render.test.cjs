const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,value,sigma\n50,66,-2,0.1\n50,67,0,0\n51,66,2,0.2\n51,67,4,0.3\n51,69,,');
const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
const opts={labels:['Z','N','ME'],units:['','','keV'],camera:{az:38,el:26,zoom:1},errorMode:'xyz'};
test('all rendering modes and projections produce finite vector geometry',()=>{
 for(const mode of ['scatter','lines','stems','surface','wireframe','hist3d','heat-count','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','hist1d'])for(const plane of ['3d','xy','xz','yz']){
   const s=R.build(p,{...opts,mode,plane},960,540),svg=R.svg(s);
   assert.ok(s.rendered>0,mode+' '+plane);assert.ok(svg.startsWith('<?xml'));assert.doesNotMatch(svg,/\b(?:NaN|Infinity|undefined)\b/);assert.ok(s.shapes.length>5);
   if(mode.startsWith('heat-')||['hist3d','hist1d'].includes(mode))assert.equal(s.bins.reduce((a,b)=>a+b.count,0),p.points.length);
 }
});
test('independent markers, errors, deterministic sampling and pure render',()=>{
 const before=JSON.stringify(p),s=R.build(p,{...opts,mode:'scatter',plane:'3d',renderLimit:2});
 assert.equal(s.rendered,2);assert.ok(s.note.includes('sample'));assert.equal(JSON.stringify(p),before);assert.equal(R.build(p,{...opts,mode:'scatter',errorMode:'none'}).errorBars,0);assert.ok(R.build(p,{...opts,mode:'scatter',errorMode:'z'}).errorBars>0);
});
test('empty data and XML escaping remain valid',()=>{const e=R.build({points:[],domains:[null,null,null]},{emptyText:'<not & present>'});assert.equal(e.rendered,0);assert.match(R.svg(e),/&lt;not &amp; present&gt;/);});

test('R12.4 independent projection label controls preserve exact 78Ni cohort and marks',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const d=C.importTable(fs.readFileSync(path.join(__dirname,'../static/data/examples/nudat3/Literature_E2plus_NuDat3_78Ni_2019.csv'),'utf8'));
 const key=n=>d.columns.find(c=>c.label===n).key;
 const p=C.prepare(d.rows,{keys:['N','Z','value'].map(key),limits:[[26,64],[18,42],[]],parity:'ee'});
 assert.equal(p.points.length,144);
 for(const width of [320,850,1200])for(const pair of ['nz','na','za'])for(const mode of ['scatter','heat-value']){
  const a=C.nuclearPlane(p,pair),opt={mode,plane:'xy',labels:[...C.nuclearPairs[pair],'E2'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',highlightNuclide:'78Ni',labelValues:true,magicPoints:true,magicGuides:true,selected:a.points[0]?.row.id,nuclideLabels:true,highlightLabel:true,labelsVisible:true};
  const shown=R.build(a,opt,width,620),hidden=R.build(a,{...opt,nuclideLabels:false,highlightLabel:false,labelsVisible:false},width,620),restored=R.build(a,opt,width,620);
  assert.ok(shown.pointLabels>0);assert.equal(hidden.pointLabels,0);assert.equal(hidden.pointValueLabels,0);
  assert.equal(shown.highlightMarks,1);assert.equal(hidden.highlightMarks,shown.highlightMarks);assert.equal(hidden.magicMarks,shown.magicMarks);
  assert.equal(hidden.rendered,shown.rendered);assert.equal(restored.pointLabels,shown.pointLabels);assert.equal(restored.pointValueLabels,shown.pointValueLabels);
  assert.equal(R.svg(restored),R.svg(shown));
 }
});
