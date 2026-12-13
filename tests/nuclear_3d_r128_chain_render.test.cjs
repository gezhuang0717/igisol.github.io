const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,state,source,measurement_id,value,sigma\n50,50,100,100Sn,g,AME,1,1,.1\n50,51,101,101Sn,g,AME,2,2,.2\n50,52,102,102Sn,g,AME,3,3#,0\n50,52,102,102Sn,g,AME,4,4,.4\n50,53,103,103Sn,g,AME,5,5,?\n50,54,104,104Sn,g,AME,6,6,.6\n50,51,101,101mSn,m,AME,7,9,.9\n50,51,101,101Sn,g,EXPT,8,2.1,.1');
const p=C.prepareChain(d.rows,{type:'isotope',fixed:50,quantity:'c7'}),o={quantityLabel:'Mass excess',unit:'keV',legend:true,highlight:'102Sn',labelNames:true,labelValues:true};
for(const [w,h] of [[320,420],[390,460],[960,620],[1440,820]])test('1D rendering, independent series, full export and axes '+w,()=>{
 const raw=JSON.stringify(p),a=R.buildChain(p,o,w,h),no=R.buildChain(p,{...o,legend:false,errors:false,connect:false},w,h),b=R.buildChain(p,{...o,hiddenSeries:[p.series[0].id]},w,h);
 assert.equal(a.rendered,8);assert.equal(a.segments,2);assert.equal(a.errorBars,6);assert.equal(a.skippedErrors,0);assert.equal(a.highlightMarks,2);
 assert.equal(no.segments,0);assert.equal(no.errorBars,0);assert.equal(no.rendered,8);assert.deepEqual(no.domains,a.domains);assert.deepEqual(no.layout.frame,a.layout.frame);
 assert.equal(b.rendered,8-p.series[0].points.length);assert.deepEqual(a.domains,b.domains);assert.equal(b.sourcePoints,8);
 assert.equal(a.shapes.filter(x=>x.kind==='chainPoint'&&x.extrapolated).length,1);assert.equal(a.shapes.filter(x=>x.kind==='chainLegendGlyph').length,p.series.length);
 assert.ok(a.height>no.height);assert.ok(a.shapes.filter(x=>x.kind==='axisTick'&&x.axis==='x').every(x=>Number.isInteger(Number(x.text))));
 assert.ok(a.picks.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.y)));assert.equal(R.hitTest(a,a.picks[0].x,a.picks[0].y)?.point.row.id,a.picks[0].point.row.id);
 assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);assert.match(R.svg(a),/Mass excess \(keV\)/);assert.equal(JSON.stringify(p),raw);
});
test('log domain crossing uncertainty is counted and never drawn at zero',()=>{
 const q=C.prepareChain(C.importTable('Z,N,value,sigma\n50,50,1,2\n50,51,2,0\n50,52,-1,.1').rows,{type:'isotope',fixed:50,quantity:'c2',scale:'log'});
 const a=R.buildChain(q,{},320,420);assert.equal(q.excluded.log,1);assert.equal(a.rendered,2);assert.equal(a.errorBars,0);assert.equal(a.skippedErrors,1);assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
 const empty=R.buildChain(C.prepareChain(d.rows,{type:'isotope',fixed:999,quantity:'c7'}),{},320,420);assert.equal(empty.rendered,0);assert.match(R.svg(empty),/No matching/);
});
