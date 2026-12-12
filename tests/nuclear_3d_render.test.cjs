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
