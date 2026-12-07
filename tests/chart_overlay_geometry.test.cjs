const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('static/js/nuclide-chart.js','utf8');
test('geometry overlays are painted after nuclear cells',()=>{
 const draw=code.slice(code.indexOf('  function draw(c ='),code.indexOf('  const DRIP ='));
 const paint=draw.indexOf('for (const r of paintRows)'),overlays=draw.indexOf('drawGeometryOverlays(c, v, Wd, Hd, sc)');
 assert.ok(paint>=0&&overlays>paint,'cell paint loop must exist before geometry overlays');
 const ctx={};vm.runInNewContext(code.slice(code.indexOf('  function geometrySegments('),code.indexOf('  function drawGeometryOverlays(')),ctx);
 const v={s:4,x:5,y:7},g=ctx.geometrySegments(v,100,80,[2],true,true);
 assert.equal(JSON.stringify(g.nz),JSON.stringify([[5,73],[101,-23]]));
 assert.equal(g.magic.length,4);assert.equal(JSON.stringify(ctx.geometrySegments(v,100,80,[2],false,false)),JSON.stringify({magic:[],nz:null}));
});
test('selecting a model refits full chart, preserves zoomed view, and counts all cells',()=>{
 const source=code.slice(code.indexOf('  function setSource('),code.indexOf('  // CSS-pixel coordinates;'));
 assert.match(source,/if\(chartFitted\)fit\(\);else draw\(\)/);
 assert.match(source,/updateChartCount\(\)/);
 assert.match(code,/const count=allRows\(\)\.filter\(pass\)\.length/);
});

test('adaptive integer axes are aligned with visible cell coordinates',()=>{
 const ctx={};vm.runInNewContext(code.slice(code.indexOf('  function chartAxisTicks('),code.indexOf('  function drawChartAxes(')),ctx);
 const t=ctx.chartAxisTicks({s:4,x:-200,y:-80},400,300);
 assert.ok(t.n.length&&t.z.length);assert.ok([...t.n,...t.z].every(n=>Number.isInteger(n)&&n>=0));
 const z=ctx.chartAxisTicks({s:60,x:-3000,y:-3000},600,600);
 assert.equal(z.n[1]-z.n[0],1);
});
