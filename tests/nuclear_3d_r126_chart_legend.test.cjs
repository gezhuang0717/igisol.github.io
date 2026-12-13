const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const p=C.prepare(C.importTable('Z,N,value,sigma\n50,60,-2,.1\n50,61,0,0\n50,62,2,.2\n50,63,200,.3').rows,{keys:['c0','c1','c2']});
for(const [w,h] of [[320,560],[960,760],[1440,900]])test('exact chart class colours and independent symbol legend '+w,()=>{
 const raw=JSON.stringify(p),q={method:'manual',edges:[0,2],boundary:'lower',colours:['#112233','#445566','#778899']},map=C.colourMapping(p.points.map(x=>x.colour),q),o={mode:'scatter',plane:'3d',colourMap:map,colourLabel:'ME (keV)',symbolLegend:true,errorMode:'z',highlightNuclide:'110Sn',wallPlanes:['xy','xz'],magicGuides:true},a=R.build(p,o,w,h),b=R.build(p,{...o,legend:false,symbolLegend:false},w,h),t=R.colourBarTable(a.colourBar);
 assert.equal(C.mappedColor(0,map),'#445566');assert.equal(C.mappedColor(2,map),'#778899');assert.equal(C.mappedColor(-2,map),'#112233');assert.deepEqual(t.rows.map(x=>x.at(-1)),q.colours);assert.equal(t.rows[1][8],true);assert.equal(t.rows[1][9],false);assert.ok(a.symbolLegend.length>=4);assert.equal(b.symbolLegend.length,0);assert.equal(a.rendered,b.rendered);assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);assert.equal(JSON.stringify(p),raw);
});
test('chart palette conversions',()=>{assert.equal(C.color(0,[0,1],'con-rainbow'),C.cssColourHex('hsl(270,85%,52%)'));assert.equal(C.cssColourHex('rgb(68,1,84)'),'#440154');});
