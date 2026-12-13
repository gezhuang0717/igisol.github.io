const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,Energy [keV],Colour [fm],Colour [fm]_sigma\n49,49,98,0.2,100,1\n49,50,99,0.4,20,2\n50,49,99,1,60#,3\n50,50,100,2,,\n51,50,101,4,50,4\n51,51,102,8,90,5');
const p=C.prepare(d.rows,{keys:['c1','c0','c3'],colourKey:'c4'}),base={mode:'hist3d',histMetric:'mean',labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',colourColumnSelected:true,colourKey:'c4',colourStatistic:'single',colourLabel:'Colour (fm)',colourOptions:{method:'manual',edges:[25,75],colours:['#112233','#445566','#778899']},magicGuides:true,magicGuideLabels:true,referenceNZ:true,wallPlanes:['xy','xz','yz'],wallLabels:true};
for(const [w,h] of [[320,560],[960,760],[1440,900]])test('physical floor, exact colours and independent guides '+w,()=>{
 const raw=JSON.stringify(p);
 for(const scale of ['linear','log','symlog'])for(const style of ['solid','dashed','double']){
  const a=R.build(p,{...base,histHeightScale:scale,magicGuideStyle:style,magicGuideWidth:.65,magicGuideOpacity:.6},w,h),b=R.build(p,{...base,histHeightScale:scale,magicGuides:false,referenceNZ:false},w,h);
  assert.deepEqual(a.bins,b.bins);assert.deepEqual(a.colourBar,b.colourBar);assert.equal(a.rendered,6);assert.equal(a.magicGuideCount,2);assert.equal(a.referenceGuideCount,1);
  const g=a.shapes.filter(x=>x.kind==='magicGuideLine');assert.ok(g.length>=2);
  assert.ok(g.every(x=>x.floorBaseline===a.heightBaseline&&x.floorDisplay===C.transform(a.heightBaseline,scale)&&x.guideStyle===style&&x.sw===.65));
  assert.ok(g.every(x=>x.physicalEndpoints.every(([u,v])=>Math.abs(x.coefficients[0]*u+x.coefficients[1]*v-x.value)<1e-10)));
  assert.equal(g.length,style==='solid'?2:style==='double'?4:g.length);
  for(const bin of a.bins){const top=a.shapes.find(x=>x.kind==='columnFace'&&x.top&&x.binId===bin.bin_id);assert.equal(top.fill,bin.colour_hex);assert.ok(a.shapes.filter(x=>x.kind==='wallPoint'&&x.binId===bin.bin_id).every(x=>x.fill===bin.colour_hex));}
  assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
 }
 assert.equal(JSON.stringify(p),raw);
});
test('N-A and Z-A physical shell guides and nonphysical/log axis suppression',()=>{
 for(const [keys,labels] of [[['c1','c2','c3'],['N','A','Energy']],[['c0','c2','c3'],['Z','A','Energy']]]){
  const q=C.prepare(d.rows,{keys,colourKey:'c4'}),s=R.build(q,{...base,labels,histHeightScale:'log',magicGuideStyle:'solid'});
  assert.ok(s.shapes.some(x=>x.kind==='magicGuideLine'&&x.nuclearAxis===(labels[0]==='N'?'Z':'N')&&x.coefficients[0]===-1&&x.coefficients[1]===1));
 }
 const q=C.prepare(d.rows,{keys:['c1','c0','c3'],scales:['log','linear','linear'],colourKey:'c4'}),s=R.build(q,{...base,scales:['log','linear','linear']});
 assert.equal(s.magicGuideCount,0);
 for(const mode of ['heat-value','heat-mean']){const a=R.build(p,{...base,mode,plane:'xy'});for(const b of a.bins){assert.equal(a.shapes.find(x=>x.kind==='heatCell'&&x.binId===b.bin_id).fill,b.colour_hex);}}
});
