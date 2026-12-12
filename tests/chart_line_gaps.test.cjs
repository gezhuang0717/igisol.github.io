const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const CP=require('../static/js/chain-plot.js');
test('solid lines only adjacent; explicit guides do not create data or mix series',()=>{
 const p=(x,series='ame',g=1,styleKey=series)=>({x,y:x,g,series,styleKey});
 const points=[p(6),p(1),p(2),p(4),p(5),p(9,'model'),p(10,'model'),p(11,'model',2)];
 const a=CP.lineSegments(points);
 assert.deepEqual(a.solid.map(pair=>pair.map(q=>q.x)),[[1,2],[4,5],[5,6],[9,10]]);
 assert.deepEqual(a.gaps.map(pair=>pair.map(q=>q.x)),[[2,4]]);
 assert.equal(points.length,8);
});
test('new line options default off and both renderers share the connector',()=>{
 const html=fs.readFileSync('layouts/_shortcodes/nuclide-chart.html','utf8'),js=fs.readFileSync('static/js/nuclide-chart.js','utf8');
 for(const n of ['gap-lines','import-lines'])assert.match(html,new RegExp('<input type="checkbox" name="nc-'+n+'">'));
 const main=js.slice(js.indexOf('  function drawPlot('),js.indexOf('  function drawResidual('));
 const residual=js.slice(js.indexOf('  function drawResidual('),js.indexOf("  rc.addEventListener('mousemove'"));
 assert.match(main,/drawChainConnections\(c,ps,px,py,sc\)/);
 assert.match(residual,/drawChainConnections\(c,ps,px,py,(?:1|sc)\)/);
 assert.match(js,/drawPlot\(ctx,o.width,pc._ch\*sc,sc\)/);
 assert.match(js,/gap_guides/);
 assert.match(js,/connect_imported_points/);
});

test('residual renderer executes its connector at unit scale with real series points',()=>{
 const vm=require('node:vm'),js=fs.readFileSync('static/js/nuclide-chart.js','utf8');
 const start=js.indexOf('  function drawResidual('),end=js.indexOf("  rc.addEventListener('mousemove'",start);
 assert.ok(start>=0&&end>start,'residual renderer extraction');
 const calls=[],markers=[],noop=()=>{};
 const canvas=Object.fromEntries(['clearRect','fillRect','strokeRect','fillText','beginPath','moveTo','lineTo','stroke','save','rect','clip','setLineDash','restore'].map(k=>[k,noop]));
 const points=[{x:66,y:0.1,e:0.01,g:50,series:'model',styleKey:'model'},{x:67,y:0.2,e:0.02,g:50,series:'model',styleKey:'model'}];
 const visibility=CP.createSeriesVisibility(),series=[{id:'model',key:'model',shape:'model',color:'#123'}];
 const ctx={shownSeries:()=>visibility.series(series),shownPoints:rows=>visibility.points(rows),canvas,rg:{},pc:{_cw:320},root:{querySelector:()=>({hidden:false})},plotDomain:{x0:65,x1:68},residualDomain:null,residualPts:points,plotPts:{groups:[50]},
 chainStyle:()=>({markerDiameter:7.2,lineWidth:1,tickSize:10,titleSize:12}),lineWidth:()=>1,chainInput:()=>({checked:true}),ink:'#222',niceTicks:()=>[],fmtTick:String,pq:{value:'me'},EDITION:{ame:'AME2026'},
 CP:{chainExtent:()=>({y0:-1,y1:1}),paintMarker:(...a)=>markers.push(a)},residualGeom:()=>({L:40,R:20,T:20,B:30,px:x=>x,py:y=>y}),
 drawBands:noop,visibleSeries:[{id:'model',shape:'model',color:'#123'}],inSeries:(p,s)=>p.series===s.id,USER:{typed:null},shiftOf:()=>0,drawChainConnections:(c,ps,px,py,scale)=>calls.push({count:ps.length,scale})};
 vm.runInNewContext(js.slice(start,end),ctx);
 ctx.drawResidual(canvas,320,240,true);
 assert.deepEqual(calls,[{count:2,scale:1}]);assert.equal(markers.length,2);
 visibility.set('model',false);calls.length=0;markers.length=0;ctx.drawResidual(canvas,320,240,true);assert.equal(calls.length,0);assert.equal(markers.length,0);assert.equal(points.length,2);
});
