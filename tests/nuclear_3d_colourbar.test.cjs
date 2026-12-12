const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const data=C.importTable('Z,N,value\n50,60,-3\n50,61,0\n50,62,1\n50,63,2\n50,64,7');
const prep=C.prepare(data.rows,{keys:['c0','c1','c2']});
const rows=table=>table.rows.map(row=>Object.fromEntries(table.headers.map((h,i)=>[h,row[i]])));
const swatches=scene=>scene.shapes.filter(s=>s.kind==='colourSwatch');

test('a custom continuous range controls points, figure key and all 257 exported samples',()=>{
 const map=C.colourMapping(prep.points.map(p=>p.colour),{lo:-5,hi:5});
 const scene=R.build(prep,{colourMap:map,colourLabel:'ME (keV)'}),table=rows(R.colourBarTable(scene.colourBar));
 assert.deepEqual(scene.colourDomain,[-5,5]);assert.deepEqual(scene.colourBar.mapping.domain,[-5,5]);
 assert.equal(table.length,257);assert.equal(table[0].value,-5);assert.equal(table[128].value,0);assert.equal(table[256].value,5);
 assert.equal(table[0].colour_hex,'#440154');assert.equal(table[128].colour_hex,'#21918c');assert.equal(table[256].colour_hex,'#fde725');
 const drawn=scene.shapes.filter(s=>s.type==='circle').map(s=>s.fill).sort();
 assert.deepEqual(drawn,prep.points.map(p=>C.color(p.colour,[-5,5])).sort());
 const hidden=R.build(prep,{colourMap:map,legend:false});assert.equal(swatches(hidden).length,0);assert.deepEqual(hidden.colourBar.mapping,{method:map.method,domain:map.domain,edges:map.edges});
 assert.equal(R.colourBarTable(hidden.colourBar).rows.length,257);
});

test('discrete colorbars and table preserve open tails and exact right-inclusive boundaries',()=>{
 const map=C.colourMapping(prep.points.map(p=>p.colour),{method:'manual',edges:[0,2]}),before=JSON.stringify(map);
 const scene=R.build(prep,{colourMap:map}),table=rows(R.colourBarTable(scene.colourBar));
 assert.deepEqual(swatches(scene).map(s=>s.fill),['#440154','#21918c','#fde725']);
 assert.deepEqual(table.map(r=>[r.lower_bound,r.upper_bound,r.lower_inclusive,r.upper_inclusive]),[[null,0,false,true],[0,2,false,true],[2,null,false,false]]);
 assert.deepEqual(table.map(r=>r.colour_hex),['#440154','#21918c','#fde725']);
 assert.deepEqual(scene.shapes.filter(s=>s.type==='circle').map(s=>s.fill).sort(),['#440154','#440154','#21918c','#21918c','#fde725'].sort());
 for(const vertical of [false,true]){
  const bar=R.standaloneColourBar(scene.colourBar,vertical);
  assert.deepEqual(swatches(bar).map(s=>s.fill),table.map(r=>r.colour_hex));
  assert.deepEqual(bar.ticks.map(t=>t.raw),[0,2]);
  assert.doesNotMatch(R.svg(bar),/\b(?:NaN|Infinity|undefined)\b/);
 }
 assert.equal(JSON.stringify(map),before);
});

test('quantile boundaries and a one-record one-class sample stay discrete in saved colorbars',()=>{
 const map=C.colourMapping([0,1,2,3,100],{method:'quantile',count:4});
 assert.deepEqual(map.edges,[1,2,3]);
 const scene=R.build(prep,{colourMap:map}),table=rows(R.colourBarTable(scene.colourBar));
 assert.equal(table.length,4);assert.deepEqual(table.map(r=>r.upper_bound),[1,2,3,null]);
 assert.equal(new Set(table.map(r=>r.colour_hex)).size,4);
 assert.deepEqual(swatches(scene).map(s=>s.fill),table.map(r=>r.colour_hex));
 const constant=C.colourMapping([2],{method:'quantile'}),single=R.build(prep,{colourMap:constant});
 const singleton=rows(R.colourBarTable(single.colourBar));assert.equal(singleton.length,1);
 assert.equal(singleton[0].colour_hex,'#21918c');assert.equal(singleton[0].lower_bound,null);assert.equal(singleton[0].upper_bound,null);
 assert.equal(R.standaloneColourBar(single.colourBar).ticks[0].label,'All finite values');
});

test('binned statistics retain their own scale and cannot inherit an unrelated point mapping',()=>{
 const map=C.colourMapping([-100,100],{method:'manual',edges:[-20,20]});
 for(const mode of ['heat-count','heat-mean','hist3d']){
  const scene=R.build(prep,{mode,colourMap:map,binMode:'unit',integerAxes:[true,true,false]});
  assert.equal(scene.colourBar.mapping,undefined);
  assert.equal(R.colourBarTable(scene.colourBar).rows.length,257);
  assert.equal(scene.bins.reduce((n,b)=>n+b.count,0),5);
 }
});
