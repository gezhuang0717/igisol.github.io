const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,value,sigma\n28,50,78,78Ni,2600,33\n28,51,79,79Ni,1,0\n29,50,79,79Cu,2,.2\n29,52,81,81Cu,5,.3\n30,50,80,80Zn,6,.1');
d.rows.forEach(x=>{x.overlays=x.N===50||x.Z===28?['magic']:[]});
const p=C.prepare(d.rows,{keys:['c1','c0','c4']});
for(const [w,h] of [[320,560],[960,760],[1440,900]])test('compact magic markers and separate N/Z toggles '+w,()=>{
 const raw=JSON.stringify(p),o={mode:'scatter',plane:'xy',labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',size:2.4,magicPoints:true,magicGuides:true,magicN:true,magicZ:true,overlayKeys:['magic'],autoMarker:false,magicPointStyle:'outline'},e=R.build(p,o,w,h),f=R.build(p,{...o,magicPointStyle:'double'},w,h);
 assert.equal(e.magicMarks,4);assert.equal(e.overlayMarks,4);assert.ok(e.shapes.filter(x=>x.kind==='magicMark').every(x=>x.r<=2.4000001));assert.equal(e.shapes.filter(x=>x.kind==='overlayMark').length,0);assert.equal(f.shapes.filter(x=>x.kind==='magicMarkOuter').length,f.magicMarks);assert.equal(R.build(p,{...o,magicN:false,magicZ:true},w,h).magicMarks,2);assert.equal(R.build(p,{...o,magicN:true,magicZ:false},w,h).magicMarks,3);assert.equal(JSON.stringify(p),raw);assert.doesNotMatch(R.svg(e),/\b(?:NaN|Infinity|undefined)\b/);
});
test('compact figure labels preserve known measurement uncertainty',()=>{
 assert.equal(C.compactUncertainty(C.datum(82,0),'plusminus',true,true),'82');assert.equal(C.compactUncertainty(C.datum(2,null)),'2');assert.equal(C.compactUncertainty(C.datum(369.28,.64),'parentheses'),'369.28(64)');
});
test('figure labels round a long computed uncertainty, and leave published ones alone',()=>{
 const P=require('../static/js/ame-display-precision.js');
 const show=(v,s)=>{const d=C.labelRounded({v:Number(v),s:s===null?null:Number(s),rawV:v,rawS:s===null?undefined:s});return P.formatDisplayPair([d.rawV===undefined?String(d.v):d.rawV,d.rawS===undefined?String(d.s??'?'):d.rawS],'?',{notation:'parentheses',show:s!==null});};
 assert.equal(show('1276.442500000','2.837032226'),'1276.4(28)');
 assert.equal(show('4629.70250','0.52852'),'4629.70(53)');
 assert.equal(show('1553.794','0.008'),'1553.794(8)');
 assert.equal(show('369.2826','0.6424'),'369.2826(6424)');
 assert.equal(show('3.254610972920555',null),'3.254611');
});
