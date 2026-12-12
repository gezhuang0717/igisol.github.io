const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const data=C.importTable('Z,N,A,nuclide,value,sigma\n28,50,78,78Ni,2600,33\n28,48,76,76Ni,1000,20\n29,51,80,80Cu,0,0\n30,52,82,82Zn,-600,10\n30,52,82,82mZn,-550,12\n32,55,87,87Ge,1100,?');
const p=C.prepare(data.rows,{keys:['c1','c0','c4']});
const opts={mode:'hist3d',plane:'3d',histMetric:'value',labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,highlightNuclide:'78Ni'};
const main={prep:p,opt:opts},projections=['nz','na','za'].map((pair,i)=>({id:['xy','xz','yz'][i],prep:C.nuclearPlane(p,pair),opt:{...opts,mode:'heat-value',plane:'xy',labels:[...C.nuclearPairs[pair],'Energy'],magicGuides:true,magicPoints:true,nuclideLabels:true,labelValues:true,autoLabelDensity:true,referenceNZ:true,deltaGuide:true,deltaNZ:22}}));
for(const [w,h] of [[320,560],[850,620],[1440,760]])for(const layout of ['arranged','free'])test('composite '+w+' '+layout,()=>{
 const raw=JSON.stringify(p),s=R.compose(main,projections,w,h,{layout}),b=R.build(p,opts,w,h),frames=s.layout.composite.frames;
 assert.equal(JSON.stringify(p),raw);assert.deepEqual(s.bins,b.bins);assert.equal(s.rendered,b.rendered);assert.equal(s.composition.layers.length,4);assert.deepEqual(frames.map(x=>x.id),['main','xy','xz','yz']);
 for(const f of frames){assert.ok(f.x>=-1e-6&&f.y>=-1e-6&&f.x+f.w<=s.width+1e-6&&f.y+f.h<=s.height+1e-6);}
 if(layout==='arranged')for(const a of frames)for(const b of frames)if(a!==b)assert.ok(a.x+a.w<=b.x+1e-6||b.x+b.w<=a.x+1e-6||a.y+a.h<=b.y+1e-6||b.y+b.h<=a.y+1e-6);
 const svg=R.svg(s);assert.doesNotMatch(svg,/\b(?:NaN|Infinity|undefined)\b/);assert.equal((svg.match(/data-studio-layer=/g)||[]).length,4);
 const clips=[...svg.matchAll(/<clipPath id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(clips).size,clips.length);
 const one=R.compose(main,projections.filter(x=>x.id==='xy'),w,h,{layout,mainVisible:false,positions:{xy:{dx:12,dy:-8,scale:.75,opacity:.8,background:.3}}});assert.deepEqual(one.bins,b.bins);assert.equal(one.composition.layers.length,1);assert.equal(one.composition.layers[0].background,.3);
 const layer=one.composition.layers[0],pick=layer.scene.picks[0],hit=R.hitTest(one,layer.x+pick.x*layer.scale,layer.y+pick.y*layer.scale,6);
 assert.ok(hit&&hit.view==='xy'&&hit.bin);assert.equal(R.hitTest(one,-10,-10),null);
});
for(const mode of ['scatter','hist3d'])test('independent walls '+mode,()=>{
 const raw=JSON.stringify(p),style={...opts,mode,wallPlanes:['xy','xz','yz'],wallOffsets:{xy:.02,xz:.12,yz:.22},wallOpacities:{xy:.3,xz:.5,yz:.7},wallLabels:true},s=R.build(p,style,960,760),b=R.build(p,{...style,wallPlanes:[]},960,760),n=mode==='scatter'?p.points.length:b.rendered;
 assert.equal(JSON.stringify(p),raw);assert.deepEqual(s.bins,b.bins);assert.equal(s.rendered,b.rendered);assert.deepEqual(s.projectedPointsByPlane,{xy:n,xz:n,yz:n});assert.equal(s.wallPositions.xy.offset,.02);assert.equal(s.wallPositions.xz.opacity,.5);assert.equal(s.wallPositions.yz.offset,.22);
 const off=R.build(p,{...style,wallPlanes:['xy','yz']},960,760);assert.deepEqual(off.projectedPointsByPlane,{xy:n,xz:0,yz:n});assert.deepEqual(off.bins,b.bins);
});
test('responsive annotation budget and physical reference equations',()=>{
 const q=C.nuclearPlane(p,'na'),o={...projections[1].opt,labelBudget:80,magicN:false,magicZ:true,chainGuide:'A',chainNumber:78};
 const sm=R.build(q,o,320,560),lg=R.build(q,o,1440,760);assert.ok(sm.ordinaryLabelBudget<lg.ordinaryLabelBudget);assert.ok(sm.shapes.every(a=>a.kind!=='magicGuideLine'||a.nuclearAxis==='Z'));
 const d=sm.shapes.find(a=>a.kind==='referenceGuideLine'&&a.reference==='N−Z=22');assert.deepEqual(d.coefficients,[2,-1]);assert.equal(d.value,22);
 const chain=sm.shapes.find(a=>a.kind==='referenceGuideLine'&&a.reference==='A=78');assert.deepEqual(chain.coefficients,[0,1]);
 assert.deepEqual(sm.bins,R.build(q,{...o,magicGuides:false,deltaGuide:false,referenceNZ:false,chainGuide:'none'},320,560).bins);
});
test('new public settings survive whitelist; private table does not',()=>{
 const a=C.sanitizePopupSettings({source:'ame',edition:'2026',composite:true,compositeLayout:'free','layer-dx-xy':10,'wall-offset-yz':.12,'side-marker-xz':'triangle',local_table:'private'}).settings;
 assert.equal(a.composite,'true');assert.equal(a['layer-dx-xy'],'10');assert.equal(a['wall-offset-yz'],'0.12');assert.equal(a['side-marker-xz'],'triangle');assert.equal(a.local_table,undefined);
 const b=C.sanitizePopupSettings({source:'local',composite:true,local_table:'secret'}).settings;assert.equal(b.source,'ame');assert.equal(b.local_table,undefined);
});
