const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,height,height_sigma,colour,colour_sigma\n28,50,78,78Ni,-2,.1,100,2\n28,51,79,79Ni,0,0,10,1\n29,50,79,79Cu,2,.2,50,3\n29,50,79,79mCu,4,.4,70#,4\n29,52,81,81Cu,5,.3,,\n30,50,80,80Zn,6,.1,8,1#');
const p=C.prepare(d.rows,{keys:['c1','c0','c4'],colourKey:'c6'}),opt={mode:'hist3d',histMetric:'mean',plane:'3d',labels:['N','Z','Height'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',colourColumnSelected:true,colourKey:'c6',colourStatistic:'mean',colourLabel:'Other physical quantity with a long publication caption (fm)',colourOptions:{method:'manual',edges:[25,75],colours:['#112233','#445566','#778899']},wallPlanes:['xy','xz','yz'],symbolLegend:true,legendQuantity:true,highlightNuclide:'80Zn',magicGuides:true,magicPoints:true,overlayKeys:['magic','isomer'],errorMode:'xyz'};
for(const [w,h] of [[320,560],[390,560],[960,760],[1440,900]])test('all legend lines and simultaneous flags '+w,()=>{
 for(const mode of ['hist3d','scatter','heat-mean']){
  const o={...opt,mode,plane:mode.startsWith('heat-')?'xy':'3d'},a=R.build(p,o,w,h),b=R.build(p,{...o,symbolLegend:false},w,h);
  assert.ok(a.symbolLegendLines>0);assert.equal(a.symbolLegendDrawn,a.symbolLegendLines);
  assert.equal(a.shapes.filter(x=>x.kind==='symbolLegend').length,a.symbolLegendLines);
  assert.ok(a.height>b.height);assert.deepEqual(a.layout.frame,b.layout.frame);
  assert.deepEqual(a.bins,b.bins);assert.deepEqual(a.colourBar,b.colourBar);
  const rows=a.shapes.filter(x=>x.kind==='symbolLegend');
  assert.ok(rows.every((x,i)=>i===0||rows[i-1].bounds.y1<=x.bounds.y0));
  assert.ok(rows.every(x=>x.bounds.y0>=b.height&&x.bounds.y1<=a.height));
  if(mode==='hist3d'){assert.ok(a.shapes.some(x=>x.kind==='columnFace'&&x.colourValue===8&&x.stroke==='#dc2626'));assert.ok(a.shapes.some(x=>x.kind==='columnColourFlag'&&x.colourValue===8&&x.stroke==='#a16207'));}
  assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
 }
});
