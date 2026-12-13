const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const raw=['N,Z,Energy [keV]',...[0,2,8,20,28,50,82,126,150].flatMap((n,i)=>[0,2,8,20,28,50,82,100].map((z,j)=>[n,z,1+i+j].join(',')))].join('\n');
const data=C.importTable(raw),p=C.prepare(data.rows,{keys:['c0','c1','c2']});
const o={labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],plane:'3d',histMetric:'mean',binMode:'unit',magicGuides:true,magicGuideLabels:true,magicN:true,magicZ:true,legend:false,magicGuideStyle:'solid'};
for(const [w,h] of [[320,500],[960,620],[1440,820]])test('Both physical magic axes are always readable across camera angles '+w,()=>{
 for(const mode of ['hist3d','scatter','surface','wireframe'])for(const az of [-180,-90,-30,0,45,90,179])for(const el of [-80,0,22,80]){
  const a=R.build(p,{...o,mode,camera:{az,el,zoom:1}},w,h),b=R.build(p,{...o,mode,camera:{az,el,zoom:1},magicGuideLabels:false},w,h);
  assert.deepEqual(a.magicLabelsByAxis.N,[2,8,20,28,50,82,126]);assert.deepEqual(a.magicLabelsByAxis.Z,[2,8,20,28,50,82]);
  assert.equal(a.shapes.filter(x=>x.kind==='magicKeyLabel'&&x.nuclearAxis==='N').length,7);assert.equal(a.shapes.filter(x=>x.kind==='magicKeyLabel'&&x.nuclearAxis==='Z').length,6);
  assert.equal(a.shapes.filter(x=>x.kind==='magicKeyHeading').length,2);
  assert.ok(a.shapes.filter(x=>x.kind==='magicKeyLabel'||x.kind==='magicKeyHeading').every(x=>x.bounds.x0>=0&&x.bounds.x1<=a.width&&x.bounds.y0>=b.height&&x.bounds.y1<=a.height));
  assert.deepEqual(a.layout.frame,b.layout.frame);assert.deepEqual(a.bins,b.bins);assert.deepEqual(a.colourBar,b.colourBar);assert.equal(a.rendered,b.rendered);
  assert.equal(b.shapes.filter(x=>x.kind==='magicKeyLabel').length,0);
  assert.doesNotMatch(R.svg(a),/\b(?:NaN|Infinity|undefined)\b/);
 }
});
test('N and Z flags remain separate; numeric planes are not mislabeled',()=>{
 const a=R.build(p,{...o,mode:'hist3d',magicN:false}),b=R.build(p,{...o,mode:'scatter',magicZ:false,dark:true});
 assert.deepEqual(a.magicLabelsByAxis.N,[]);assert.ok(a.magicLabelsByAxis.Z.includes(50));assert.deepEqual(b.magicLabelsByAxis.Z,[]);assert.ok(b.magicLabelsByAxis.N.includes(126));
 assert.ok(a.shapes.filter(x=>x.kind==='magicGuideLine').every(x=>x.nuclearAxis==='Z'));
 assert.ok(b.shapes.filter(x=>x.kind==='magicGuideLine').every(x=>x.nuclearAxis==='N'));
 const c=R.build(p,{...o,mode:'scatter',labels:['X','Y','Energy']});assert.equal(c.magicGuideCount,0);assert.deepEqual(c.magicLabelsByAxis,{N:[],Z:[]});
 const d=R.build(C.prepare(data.rows,{keys:['c2','c1','c0']}),{...o,mode:'scatter',labels:['Energy','Z','N'],units:['keV','',''],integerAxes:[false,true,true]});assert.ok(d.magicLabelsByAxis.N.includes(126));assert.ok(d.magicLabelsByAxis.Z.includes(82));
});

test('independent scientific legend never moves the magic key or clips large localized captions',()=>{for(const mode of ['hist3d','scatter']){const opt={...o,mode,font:24,magicNCaption:'N:n maagiset luvut',magicZCaption:'Nombres magiques Z',symbolLegend:true,legendQuantity:true},a=R.build(p,opt,320,500),b=R.build(p,{...opt,symbolLegend:false},320,500);const key=s=>s.shapes.filter(x=>['magicKeyHeading','magicKeyLabel'].includes(x.kind));assert.deepEqual(key(a),key(b));assert.ok(key(a).every(x=>x.bounds.x0>=0&&x.bounds.x1<=a.width&&x.bounds.y1<=b.height));assert.ok(a.shapes.filter(x=>x.kind==='symbolLegend').every(x=>x.bounds.y0>=b.height));}});
