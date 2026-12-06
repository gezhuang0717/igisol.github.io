const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('static/js/nuclide-chart.js','utf8');
test('geometry overlays are opt-in and painted after nuclear cells',()=>{
 const draw=code.slice(code.indexOf('  function draw(c ='),code.indexOf('  const DRIP ='));
 assert.ok(draw.indexOf('for (const r of allRows())')<draw.indexOf('drawGeometryOverlays(c, v, Wd, Hd, sc)'));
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
