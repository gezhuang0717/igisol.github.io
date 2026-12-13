const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('label,measurement_id,Flight time [us],Flight time [us]_sigma,Resolving power,Resolving power_sigma,Optional colour [fm]\nA,a,1.250,.1,100,2,10\nB,b,2.500#,.2,200,4,20\nC,c,3.750,?,300,0,\nD,d,,,400,5,40\nE,e,-1.000,2,500,6,50\nF,f,3.750,.05,350,7,60');
const opt={type:'xy',xKey:'c2',quantity:'c4',xLabel:'Flight time',xUnit:'us',colourKey:'c6'},p=C.prepareChain(d.rows,opt);
test('general X-Y requires exactly two selected numerical fields, not nuclear identities or a third observable',()=>{
 assert.equal(p.points.length,5);assert.equal(p.excluded.missing,1);assert.equal(p.excluded.coordinate,0);assert.ok(p.points.every(q=>q.row.Z===null&&q.row.N===null));
 assert.equal(p.points.find(q=>q.row.id==='b').xDatum.estimated,true);assert.equal(p.points.find(q=>q.row.id==='c').colour,null);assert.equal(p.series[0].segments.length,0);
 assert.equal(C.prepareChain(d.rows,{...opt,measured:true}).points.length,4);assert.equal(C.prepareChain(d.rows,{...opt,xScale:'log'}).points.length,4);
 assert.equal(C.prepareChain(d.rows,{...opt,xMin:2,xMax:4,yMin:200,yMax:300}).points.length,2);
 const swap=C.prepareChain(d.rows,{type:'xy',xKey:'c4',quantity:'c2'});assert.equal(swap.points.length,5);assert.equal(swap.points[0].x,100);assert.equal(swap.points[0].datum.v,1.25);
 const two=C.importTable('X,Y\n0,10\n1,20\n2,30');assert.equal(C.prepareChain(two.rows,{type:'xy',xKey:'c0',quantity:'c1'}).points.length,3);
 assert.throws(()=>C.prepareChain(two.rows,{type:'xy',quantity:'c1'}));assert.throws(()=>C.prepareChain(two.rows,{type:'xy',xKey:'c0',quantity:'c1',xMin:3,xMax:2}));
});
test('generic line option preserves duplicate X and original row order',()=>{
 const before=JSON.stringify(d.rows),q=C.prepareChain(d.rows,{...opt,connectXY:true});
 assert.equal(q.ambiguous,1);assert.deepEqual(q.series[0].segments.map(e=>e.map(t=>t.row.id)),[['e','a'],['a','b']]);assert.equal(JSON.stringify(d.rows),before);
});
test('two-axis raw tokens, X and Y uncertainties, flags and optional colour are exported',()=>{
 const t=C.chainExportRows(p,'Resolving power',''),rows=C.readTable(C.chainDelimited(t)).rows.map(r=>Object.fromEntries(t.headers.map((h,i)=>[h,r[i]])));
 assert.ok(!t.headers.includes('z_value'));assert.equal(rows.length,5);assert.equal(rows.find(r=>r.id==='e').x_value_raw,'-1.000');assert.equal(rows.find(r=>r.id==='b').x_value_raw,'2.500#');assert.equal(rows.find(r=>r.id==='b').x_sigma,'0.2');assert.equal(rows.find(r=>r.id==='b').x_value_extrapolated,'true');assert.equal(rows.find(r=>r.id==='c').x_sigma,'');assert.equal(rows.find(r=>r.id==='c').sigma,'0');assert.equal(rows[0].x_unit,'us');
 assert.equal(C.xlsx([t.headers,...t.rows])[0],80);
});
for(const w of [320,390,960,1440])test('true XY figure, fractional ticks, independent axes and error bars '+w,()=>{
 const raw=JSON.stringify(p),o={quantityLabel:'Resolving power',colourLabel:'Colour (fm)',errors:true},a=R.buildChain(p,o,w,560),b=R.buildChain(p,{...o,errors:false,legend:false,colourBar:false},w,560);
 assert.equal(a.rendered,5);assert.equal(a.xErrorBars,4);assert.equal(a.yErrorBars,4);assert.equal(a.errorBars,8);assert.equal(b.errorBars,0);assert.deepEqual(a.domains,b.domains);assert.equal(a.shapes.filter(q=>q.kind==='chainXError').length,4);assert.equal(a.shapes.filter(q=>q.kind==='chainPoint'&&q.extrapolated).length,1);assert.ok(a.shapes.some(q=>q.kind==='axisName'&&q.text.includes('Flight time')));assert.ok(a.shapes.some(q=>q.kind==='axisName'&&q.text.includes('Resolving power')));assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);assert.equal(JSON.stringify(p),raw);
 const log=C.prepareChain(d.rows,{...opt,xScale:'log'}),s=R.buildChain(log,o,w,560);assert.equal(s.rendered,4);assert.equal(s.xErrorBars,3);assert.ok(s.shapes.some(q=>q.kind==='axisName'&&q.text.includes('log')));assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
});
test('public settings retain two-axis choices but private popup removes local columns',()=>{
 const a=C.sanitizePopupSettings({source:'ame',workspaceMode:'chain1d',chainType:'xy',chainXColumn:'me',chainQuantity:'s2n',chainXScale:'log',chainXYConnect:false});
 assert.equal(a.settings.chainXColumn,'me');assert.equal(a.settings.chainQuantity,'s2n');assert.equal(a.settings.chainXScale,'log');assert.equal(a.settings.chainXYConnect,'false');
 const b=C.sanitizePopupSettings({source:'local',chainXColumn:'private',chainQuantity:'private2'});assert.equal(b.settings.chainXColumn,undefined);assert.equal(b.settings.chainQuantity,undefined);
 assert.throws(()=>C.validateFigureFormat('chain1d',{chainXColumn:'c2'}));assert.throws(()=>C.validateFigureFormat('chain1d',{chainXScale:'log'}));
});

test('general X gates are independent of nuclear coordinate gates and shared safely',()=>{
 const pub=C.sanitizePopupSettings({source:'ame',workspaceMode:'chain1d',chainType:'xy',chainXYXMin:'1.25',chainXYXMax:'3.5',chainXMin:'40'});
 assert.equal(pub.settings.chainXYXMin,'1.25');assert.equal(pub.settings.chainXYXMax,'3.5');assert.equal(pub.settings.chainXMin,'40');
 const local=C.sanitizePopupSettings({source:'local',chainXYXMin:'1.25'});assert.equal(local.settings.chainXYXMin,undefined);
 const ui=require('node:fs').readFileSync('static/js/nuclear-3d-ui.js','utf8');
 assert.ok(ui.includes("rangeFor(type==='xy'?'chainRangeXYX':'chainRangeX')"));
 assert.deepEqual(C.axisRangeGroups.chainRangeXYX,['chainXYXMin','chainXYXMax']);
 assert.deepEqual(C.axisRangeGroups.chainRangeX,['chainXMin','chainXMax']);
 assert.deepEqual(C.rangeLimits(false,'1.25','3.5'),[null,null]);
 assert.deepEqual(C.rangeLimits(true,'1.25','3.5'),[1.25,3.5]);
 assert.deepEqual(C.rangeLimits(true,'40',''),[40,null]);
 assert.ok(ui.includes("control.chainXColumn.onchange=()=>{set('chainXYXMin','');set('chainXYXMax','')"));
});
