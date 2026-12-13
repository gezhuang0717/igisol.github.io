const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,value,sigma,colour,colour_sigma\n28,50,78,78Ni,-2,.1,100,2\n28,51,79,79Ni,0,0,10,1\n29,50,79,79Cu,2,.2,50,3\n29,50,79,79mCu,4,.4,70,4\n29,52,81,81Cu,5,.3,,\n30,50,80,80Zn,6,.1,8#,1#');
const p=C.prepare(d.rows,{keys:['c1','c0','c4'],colourKey:'c6'}),opt={mode:'hist3d',histMetric:'mean',plane:'3d',labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',colourColumnSelected:true,colourKey:'c6',colourStatistic:'single',colourLabel:'Other (fm)',colourOptions:{method:'manual',edges:[25,75]},wallPlanes:['xy','xz','yz'],wallLabels:true};
for(const [w,h] of [[320,560],[960,760],[1440,900]])test('independent scientific colour '+w,()=>{
 const raw=JSON.stringify(p),a=R.build(p,opt,w,h),b=R.build(p,{...opt,colourStatistic:'mean'},w,h),off=R.build(p,{...opt,legend:false},w,h);
 assert.equal(a.bins.reduce((s,x)=>s+x.count,0),6);assert.ok(a.bins.some(x=>x.count===2&&x.colour_value===null&&x.height===3));
 assert.ok(b.bins.some(x=>x.count===2&&x.colour_value===60&&x.colour_sigma===null&&x.height===3));assert.ok(a.bins.some(x=>x.colour_value===100&&x.height===-2&&x.colour_sigma===2));assert.ok(a.bins.some(x=>x.colour_value===null&&x.count===1));assert.deepEqual(a.bins,off.bins);assert.match(a.colourLabel,/Other/);assert.equal(R.colourBarTable(a.colourBar).rows.length,3);assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
 const e=R.build(p,{...opt,mode:'heat-mean',plane:'xy'},w,h);assert.ok(e.bins.some(x=>x.count===2&&x.mean===3&&x.colour_value===null));assert.match(e.colourLabel,/Other/);assert.equal(JSON.stringify(p),raw);
});
test('extrapolation gate includes active independent colour',()=>assert.equal(C.prepare(d.rows,{keys:['c1','c0','c4'],colourKey:'c6',measured:true}).excluded.flag,1));
