const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,height,height_sigma,colour,colour_sigma\n28,50,78,78Ni,-2,.1,100,2\n28,51,79,79Ni,0,0,10,1\n29,50,79,79Cu,2,.2,50,3\n29,50,79,79mCu,4,.4,70#,4\n29,52,81,81Cu,5,.3,,\n30,50,80,80Zn,6,.1,8,1#');
const p=C.prepare(d.rows,{keys:['c1','c0','c4'],colourKey:'c6'}),opt={mode:'hist3d',histMetric:'mean',plane:'3d',labels:['N','Z','Height'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',colourColumnSelected:true,colourKey:'c6',colourStatistic:'mean',colourLabel:'Other (fm)',colourOptions:{method:'manual',edges:[25,75],colours:['#112233','#445566','#778899']},wallPlanes:['xy','xz','yz'],symbolLegend:true,legendQuantity:true};
const flags=x=>x.shapes.filter(s=>s.colourExtrapolated),ring=x=>x.shapes.filter(s=>s.kind==='colourFlag');
for(const [w,h] of [[320,560],[960,760],[1440,900]])test('independent colour uncertainty, marker and bin qualification '+w,()=>{
 const raw=JSON.stringify(p),a=R.build(p,opt,w,h),b=R.build(p,{...opt,legend:false,legendFlags:false,legendMissing:false,legendQuantity:false},w,h);
 assert.equal(a.colourFlagged,2);assert.equal(a.colourMissing,1);
 assert.ok(a.bins.some(x=>x.count===2&&x.colour_value===60&&x.colour_sigma===null&&x.colour_value_extrapolated&&x.height===3));
 assert.ok(a.bins.some(x=>x.colour_value===8&&x.colour_sigma_extrapolated&&x.height===6));
 assert.deepEqual(a.bins,b.bins);assert.deepEqual(a.colourBar,b.colourBar);
 assert.ok(flags(a).some(x=>x.kind==='columnFace'&&x.top&&x.fill==='#445566'&&x.stroke==='#a16207'));
 assert.ok(flags(a).some(x=>x.kind==='wallPoint'&&x.fill==='#112233'&&x.stroke==='#a16207'));
 assert.ok(a.symbolLegend.some(s=>s.includes('Amber outline: extrapolated colour')));
 assert.ok(a.symbolLegend.some(s=>s.includes('Grey: missing')));
 assert.ok(a.symbolLegend.some(s=>s.includes('Axes:')));
 assert.ok(!b.symbolLegend.some(s=>/Amber outline|Grey:|Axes:/.test(s)));
 const hmap=R.build(p,{...opt,mode:'heat-mean',plane:'xy'},w,h);
 assert.equal(hmap.colourFlagged,2);assert.equal(hmap.colourMissing,1);
 assert.ok(flags(hmap).some(x=>x.kind==='heatCell'&&x.fill==='#445566'&&x.stroke==='#a16207'));
 for(const mode of ['scatter','surface','wireframe','stems','lines']){
  const s=R.build(p,{...opt,mode},w,h);
  assert.equal(s.colourFlagged,2);assert.equal(s.colourMissing,1);
  assert.equal(ring(s).length,2);assert.ok(ring(s).every(x=>x.stroke==='#a16207'));
  assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
 }
 const log=R.build(p,{...opt,histHeightScale:'log'},w,h);
 assert.equal(log.rendered,3);assert.deepEqual(log.colourBar,a.colourBar);
 assert.equal(log.colourFlagged,2);assert.equal(log.colourMissing,1);
 assert.equal(R.build(p,{...opt,mode:'hist1d'},w,h).colourFlagged,0);
 assert.equal(R.build(p,{...opt,mode:'scatter',colourColumnSelected:false},w,h).colourFlagged,0);
 assert.equal(R.build(p,{...opt,mode:'scatter',points:false},w,h).shapes.filter(s=>s.kind==='colourFlag').length,0);
 assert.equal(JSON.stringify(p),raw);assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
});
test('colour extrapolation gate is independent of axis extrapolation',()=>{
 const q=C.prepare(d.rows,{keys:['c1','c0','c4'],colourKey:'c6',measured:true});
 assert.equal(q.excluded.flag,2);assert.equal(q.points.length,4);
});
