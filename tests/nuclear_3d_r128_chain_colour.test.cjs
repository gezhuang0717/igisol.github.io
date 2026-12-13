const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,state,source,measurement_id,value,sigma,other,colour,colour_sigma\n3,3,6,6Li,g,Eval,a,-1.250#,0,5,100,2\n3,4,7,7Li,g,Eval,b,2,.2,,10,1\n3,5,8,8Li,g,Eval,c,3,?,8,,\n3,5,8,8Li,g,Eval,d,4,.4,9,50,3\n3,6,9,9Li,g,Eval,e,5,.5,10,60#,4\n3,4,7,7mLi,m,Eval,f,6,.6,12,20,2\n3,4,7,7Li,g,EXPT,g,2.1,.1,13,30,1\n4,4,8,8Be,g,Eval,h,7,.7,15,40,4\n4,3,7,7Be,g,Eval,i,8,.8,17,70,7\n2,4,6,6He,g,Eval,j,9,.9,19,80,8\n5,5,10,10B,g,Eval,k,10,1,20,90,9');
const opt={type:'isotope',fixed:3,quantity:'c7',colourKey:'c10'},p=C.prepareChain(d.rows,opt);
test('independent 1D colour retains missing third values and source/state identity',()=>{
 assert.equal(p.points.length,7);assert.equal(p.series.length,3);assert.equal(p.points.find(q=>q.row.id==='b').datum.v,2);assert.equal(C.field(p.points.find(q=>q.row.id==='b').row,'c9'),null);
 assert.equal(p.points.find(q=>q.row.id==='c').colour,null);assert.equal(p.points.find(q=>q.row.id==='e').colourDatum.estimated,true);
 assert.equal(C.prepareChain(d.rows,{...opt,measured:true}).points.length,5);assert.equal(C.prepareChain(d.rows,{...opt,state:'ground'}).points.length,6);
 const t=C.chainExportRows(p,'Observable','keV',[],{label:'Colour',unit:'fm'}),rows=C.readTable(C.chainDelimited(t)).rows.map(r=>Object.fromEntries(t.headers.map((h,i)=>[h,r[i]])));
 assert.equal(rows.find(q=>q.id==='a').value_raw,'-1.250#');assert.equal(rows.find(q=>q.id==='c').colour_value,'');assert.equal(rows.find(q=>q.id==='e').colour_value_raw,'60#');assert.equal(rows.find(q=>q.id==='e').colour_value_extrapolated,'true');assert.equal(rows.find(q=>q.id==='b').colour_unit,'fm');
 assert.ok(!t.headers.includes('z_value'));assert.equal(t.rows.length,7);
});
for(const w of [320,390,960,1440])test('1D numeric colour, separate legend and immutable cohort '+w,()=>{
 const raw=JSON.stringify(p),o={quantityLabel:'Observable',unit:'keV',colourLabel:'Colour (fm)',colourConfig:{method:'manual',edges:[25,75]},legend:true,colourBar:true},a=R.buildChain(p,o,w,560),b=R.buildChain(p,{...o,legend:false,colourBar:false},w,560),h=R.buildChain(p,{...o,hiddenSeries:[p.series[0].id]},w,560);
 assert.equal(a.rendered,7);assert.equal(a.colourMissing,1);assert.equal(a.colourFlagged,1);assert.equal(a.segments,1);assert.equal(a.errorBars,5);
 assert.equal(a.shapes.filter(q=>q.kind==='chainColourFlag').length,1);assert.equal(a.shapes.find(q=>q.kind==='chainPoint'&&q.rowId==='c').fill,'#9ca3af');
 assert.deepEqual(R.colourBarTable(a.colourBar).rows.length,3);assert.deepEqual(a.colourBar,b.colourBar);assert.deepEqual(a.colourBar,h.colourBar);
 assert.equal(b.shapes.filter(q=>q.kind==='colourSwatch').length,0);assert.equal(a.shapes.filter(q=>q.kind==='colourSwatch').length,3);assert.deepEqual(a.domains,b.domains);assert.deepEqual(a.domains,h.domains);
 assert.equal(h.rendered,7-p.series[0].points.length);assert.equal(h.sourcePoints,7);assert.equal(JSON.stringify(p),raw);
 assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);assert.match(R.svg(a),/Nuclear Data 1D Chain/);
});
test('reusable format never imports numeric colour definitions or chain selection',()=>{
 assert.throws(()=>C.validateFigureFormat('chain1d',{chainColour:'c10'}));assert.throws(()=>C.validateFigureFormat('chain1d',{chainColourEdges:'10,20'}));assert.equal(C.readFigureFormat(C.figureFormatText('chain1d',{chainColourBar:false})).settings.chainColourBar,false);
 assert.equal(C.readFigureFormat(C.figureFormatText('studio3d',{sideLayout:'grid'})).settings.sideLayout,'grid');
});
