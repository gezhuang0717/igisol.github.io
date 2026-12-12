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

test('reserved bands and responsive geometry across fourteen styles, four projections, rotations and three passes',()=>{
 const modes=['scatter','lines','stems','surface','wireframe','hist3d','heat-count','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','hist1d'];
 const title='AME2026 / NUBASE2026 — measured ground-state nuclear data and reference mass excess';
 for(let pass=0;pass<3;pass++)for(const [w,h] of [[320,440],[390,470],[900,620]])for(const mode of modes)for(const plane of ['3d','xy','xz','yz']){
   const s=R.build(p,{...opts,title,labels:['Neutron number (N)','Proton number (Z)','Mass excess of nuclear ground state'],colourLabel:'Mass excess, evaluated full precision (keV)',mode,plane,padding:11+pass*5,camera:{az:[38,133,-75][pass],el:[26,65,-40][pass],zoom:1}},w,h);
   assert.ok(s.layout.frame.bottom>s.layout.frame.top,mode);
   for(const b of s.textBoxes)assert.ok(b.left>=7.9&&b.right<=s.width-7.9&&b.top>=7.9&&b.bottom<=s.height-7.9,JSON.stringify(b));
   for(let i=0;i<s.textBoxes.length;i++)for(let j=i+1;j<s.textBoxes.length;j++){
    const a=s.textBoxes[i],b=s.textBoxes[j];
    if(['tick','axis','selected'].includes(b.role)||['tick','axis','selected'].includes(a.role))assert.ok(!R.overlaps(a,b,0),JSON.stringify({mode,plane,a,b}));
   }
   for(const q of s.picks)assert.ok(q.x>=0&&q.x<=s.width&&q.y>=s.layout.frame.top-1&&q.y<=s.layout.frame.bottom+1,JSON.stringify({mode,plane,q}));
   assert.doesNotMatch(R.svg(s,2400),/\b(?:NaN|Infinity|undefined)\b/);
   assert.match(R.svg(s,2400),/width="2400"/);
 }
});
test('camera fit, clip and layout do not change numerical records',()=>{
 const before=JSON.stringify(p),s=R.build(p,{...opts,padding:22,camera:{az:120,el:80,zoom:5,panX:200,panY:100}},320,440);
 assert.equal(JSON.stringify(p),before);assert.ok(s.shapes.some(x=>x.clip));assert.match(R.svg(s),/clipPath id="studio-plot-clip"/);
});

test('heatmap and histogram camera changes preserve bins and finite geometry',()=>{
 for(const mode of ['heat-count','heat-mean','heat-weighted','hist1d'])for(const plane of ['xy','xz','yz']){
  const a=R.build(p,{...opts,mode,plane},390,470),b=R.build(p,{...opts,mode,plane,camera:{zoom:2,panX:24,panY:-18}},390,470);
  assert.equal(JSON.stringify(a.bins),JSON.stringify(b.bins));assert.ok(b.shapes.some(x=>x.clip));assert.doesNotMatch(R.svg(b),/\b(?:NaN|Infinity|undefined)\b/);
 }
});
test('large fonts and long translated titles have space on narrow phones',()=>{
 for(const font of [12,18,24])for(const mode of ['scatter','heat-mean','hist1d']){
  const s=R.build(p,{...opts,mode,font,title:'核素质量与不确定度比较数据 · AME2026 / NUBASE2026 — très longue légende scientifique',labels:['Neutron number (N)','阳子数（Z）','核素质量过剩及不确定度'],colourLabel:'核素质量与不确定度比较数据 · mass excess',padding:11},320,440);
  assert.ok(s.height>=440);
  for(const b of s.textBoxes)assert.ok(b.left>=7.9&&b.right<=s.width-7.9&&b.top>=7.9&&b.bottom<=s.height-7.9,JSON.stringify(b));
  for(let i=0;i<s.textBoxes.length;i++)for(let j=i+1;j<s.textBoxes.length;j++)assert.ok(!R.overlaps(s.textBoxes[i],s.textBoxes[j],0),JSON.stringify({mode,font,a:s.textBoxes[i],b:s.textBoxes[j]}));
 }
});

test('lattice towers, counts, tiles and stems; explicit height statistics and offsets',()=>{
 const d=C.importTable('Z,N,value,sigma,w\n50,66,-2,0.1,1\n50,66,2,0.2,3\n51,67,0,0.3,-1\n52,68,4,0.4,2'),p=C.prepare(d.rows,{keys:['c1','c0','c2']});
 const before=JSON.stringify(p),modes=['hist3d-stat','lattice-bars','lattice-count','lattice-tiles','lattice-stems'];
 for(let pass=0;pass<3;pass++)for(const [w,h] of [[320,440],[390,520],[940,660]])for(const mode of modes)for(const metric of ['unique','count','mean','weightedMean','median','min','max','std','sum']){
   const s=R.build(p,{...opts,mode,plane:'3d',binGrid:'unit',heightMetric:metric,weightKey:'c4',barWidth:88,topMarkers:true,projectionPlanes:['xy','xz','yz'],projectionGap:15+pass*10,projectionSide:pass%2?'upper':'lower',errorMode:'xyz'},w,h);
   assert.equal(s.bins.reduce((n,b)=>n+b.count,0),4);assert.equal(s.bins.length,3);assert.ok(s.bins.every(b=>b.x1-b.x0===1&&b.y1-b.y0===1));assert.doesNotMatch(R.svg(s,2400),/\b(?:NaN|Infinity|undefined)\b/);
   if(mode!=='lattice-tiles'){assert.equal(s.projectionSpecs.length,3);assert.ok(Object.values(s.projectionCounts).every(x=>x>=0&&x<=3));assert.equal(s.heightMetric,mode==='lattice-count'?'count':metric);}
   if(metric==='unique'&&['lattice-bars','lattice-stems'].includes(mode)){assert.equal(s.bins.find(b=>b.count===2).height_value,null);assert.equal(s.bins.find(b=>b.count===1&&b.mean===0).height_value,0);assert.equal(s.bins.find(b=>b.mean===4).height_sigma,.4);}
 }
 assert.equal(JSON.stringify(p),before);
 const signed=R.build(p,{...opts,mode:'lattice-bars',heightMetric:'min'},900,600);assert.equal(signed.heightBaseline,0);assert.ok(signed.bins.some(b=>b.height_value===-2));
 const log=C.prepare(d.rows,{keys:['c1','c0','c2'],scales:['linear','linear','log']});const logScene=R.build(log,{...opts,mode:'lattice-bars',heightMetric:'unique',scales:['linear','linear','log']});assert.ok(logScene.heightBaseline>0);assert.doesNotMatch(R.svg(logScene),/NaN|Infinity/);
 const bad=R.build(p,{...opts,mode:'lattice-bars',scales:['log','linear','linear']});assert.equal(bad.rendered,0);assert.match(bad.note,/linear axes/);
 const shadow=R.build(p,{...opts,mode:'scatter',points:false,projectionPlanes:['xy','xz','yz'],projectionGap:20},900,600);
 assert.equal(Object.values(shadow.projectionCounts).reduce((a,b)=>a+b,0),12);assert.ok(shadow.picks.every(q=>q.projection));assert.equal(JSON.stringify(p),before);
 assert.deepEqual(R.integerTicks([65.5,68.5],4,true),[66,67,68]);
});

test('equal physical N/Z unit lengths for 2D tiles and 3D lattice base',()=>{
 const d=C.importTable('Z,N,value\n50,66,2\n50,70,3\n52,70,4'),q=C.prepare(d.rows,{keys:['c1','c0','c2']});
 const s=R.build(q,{...opts,mode:'lattice-tiles',heightMetric:'unique'},900,640);
 assert.ok(s.nuclearCellPixelSize>0);const tiles=s.shapes.filter(x=>x.type==='rect'&&x.clip);assert.equal(tiles.length,3);for(const a of tiles)assert.ok(Math.abs(a.width-a.height)<1e-8);
});
