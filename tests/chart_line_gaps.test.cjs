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
 assert.equal((js.match(/drawChainConnections\(c,ps,px,py,sc\)/g)||[]).length,2);
 assert.match(js,/drawPlot\(ctx,o.width,pc._ch\*sc,sc\)/);
 assert.match(js,/gap_guides/);
 assert.match(js,/connect_imported_points/);
});
