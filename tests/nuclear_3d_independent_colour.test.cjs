const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,height,colour\n50,60,10,90\n50,61,20,10\n51,60,30,\n51,61,40,30\n51,61,60,70');
const p=C.prepare(d.rows,{keys:['c0','c1','c2'],colourKey:'c3'});
const base={mode:'hist3d',histMetric:'mean',binMode:'unit',integerAxes:[true,true,false],labels:['Z','N','Height'],colourLabel:'Independent colour',columnColour:true,columnColourStatistic:'mean',wallPlanes:['xy','xz','yz']};
const top=s=>s.shapes.filter(x=>x.kind==='histogramColumnFace'&&x.top);
test('independent colour uses finite bin colour mean, never height; missing is grey',()=>{
 const s=R.build(p,base,1100,800);
 assert.equal(s.colourSource,'column');assert.deepEqual(s.colourDomain,[10,90]);assert.equal(s.colourLabel,'Mean · Independent colour');
 assert.deepEqual(s.bins.map(b=>[b.height,b.colour_value,b.colour_count,b.colour_missing]),[[10,90,1,0],[20,10,1,0],[30,null,0,1],[50,50,2,0]]);
 assert.equal(top(s).length,4);
 for(const b of s.bins){const q=top(s).find(q=>q.binId===b.i+','+b.j);assert.equal(q.fill,C.color(b.colour_value,[10,90]));assert.equal(q.fill,b.colour_hex);}
 assert.equal(s.shapes.filter(q=>q.kind==='wallPoint').length,12);
 assert.ok(s.shapes.filter(q=>q.kind==='wallPoint').some(q=>q.fill==='#9ca3af'));
 const height=R.build(p,{...base,columnColour:false});assert.equal(height.colourSource,'height');assert.deepEqual(height.colourDomain,[10,50]);assert.deepEqual(height.bins.map(b=>b.height),s.bins.map(b=>b.height));
});
test('single-record colour never invents a value for duplicate cells; height is unchanged',()=>{
 const s=R.build(p,{...base,columnColourStatistic:'single'});
 assert.deepEqual(s.bins.map(b=>b.colour_value),[90,10,null,null]);
 assert.equal(s.bins.at(-1).height,50);
});
test('manual class boundaries control actual top faces, walls and saved colourbar without changing bins',()=>{
 const config={method:'manual',edges:'20,60',lo:'0',hi:'100'};
 const s=R.build(p,{...base,colourConfig:config},1100,800),m=C.colourMapping([90,10,null,50],config);
 assert.deepEqual(s.colourBar.mapping.edges,[20,60]);assert.deepEqual(s.colourDomain,[0,100]);
 assert.deepEqual(R.colourBarTable(s.colourBar).rows.length,3);
 for(const b of s.bins)assert.equal(top(s).find(q=>q.binId===b.i+','+b.j).fill,C.mappedColor(b.colour_value,m));
 const hidden=R.build(p,{...base,colourConfig:config,legend:false});assert.deepEqual(hidden.colourBar,s.colourBar);
 assert.deepEqual(hidden.bins,s.bins);assert.equal(hidden.shapes.filter(q=>q.kind==='colourSwatch').length,0);
 assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
});
test('manual continuous limits map points; height/count/heat modes apply their own units',()=>{
 const cfg={method:'continuous',lo:0,hi:100};
 const s=R.build(p,{mode:'scatter',colourConfig:cfg,colourLabel:'Independent colour'});
 assert.deepEqual(s.colourDomain,[0,100]);assert.equal(R.colourBarTable(s.colourBar).rows.length,257);
 for(const mode of ['heat-count','heat-mean','hist1d','hist3d']){const q=R.build(p,{...base,mode,plane:'xy',columnColour:false,colourConfig:cfg});assert.deepEqual(q.colourDomain,[0,100]);assert.ok(q.rendered>0);}
 assert.throws(()=>C.colourMapping([1],{method:'manual',edges:'2,1'}));
});
test('three base planes and log height keep colour independent and source records unchanged',()=>{
 const before=JSON.stringify(p);
 for(const histBase of ['xy','xz','yz'])for(const histHeightScale of ['linear','log','symlog']){
  const s=R.build(p,{...base,histBase,histHeightScale,integerAxes:[true,true,false]});
  assert.equal(s.colourSource,'column');assert.equal(s.bins.reduce((n,b)=>n+b.count,0),5);assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
 }
 assert.equal(JSON.stringify(p),before);
});
