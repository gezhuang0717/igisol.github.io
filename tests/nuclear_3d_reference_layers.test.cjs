const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const cols=[{key:'N',label:'N',unit:''},{key:'Z',label:'Z',unit:''},{key:'s2n',label:'S₂ₙ',unit:'MeV'}];
const p={columns:[cols[0],cols[1],{key:'c2',label:'value',unit:'keV'}],rows:[{quantity:'s2n'}]};
const map=C.referenceAxisMapping(p,cols,['N','Z','c2']);
const rr=(z,n,v)=>({id:'a'+z+n,Z:z,N:n,A:z+n,state:'g',source:'AME',label:'X',values:{N:{v:n,s:0},Z:{v:z,s:0},s2n:{v,s:.1}}});
const original=[rr(50,70,12),rr(50,71,11),rr(51,70,13),rr(51,71,12)],rows=C.referenceRows(original,map,'ame');
const mainRows=[{...rows[0],id:'primary',source:'measurement',values:{...rows[0].values,c2:{v:12500,s:20}}}];
const opt={keys:['N','Z','c2'],scales:['linear','linear','linear']},main=C.prepare(mainRows,opt),refPrep=C.prepare(rows,opt),style={colour:'#9ca3af',opacity:.4,mode:'auto'};
const layer={id:'ame',label:'AME',style,prep:refPrep};
test('compatible quantity and unit mapping, source remains immutable',()=>{
 assert.equal(map[2].factor,1000);assert.equal(rows[0].values.c2.v,12000);assert.equal(rows[0].values.c2.s,100);assert.equal(original[0].values.s2n.v,12);
 assert.equal(C.referenceUnitFactor('MeV/nucleon','keV'),null);
});
test('mixed or untyped quantity cannot be silently interpreted',()=>{
 assert.equal(C.referenceAxisMapping({...p,rows:[{quantity:'s2n'},{quantity:'me'}]},cols,['c2']),null);
 assert.equal(C.referenceAxisMapping({...p,rows:[{}]},cols,['c2']),null);
 assert.equal(C.referenceAxisMapping({...p,rows:[{}]},cols,['c2'],{},'s2n')[0].source,'s2n');
});
test('surface, visibility, primary counts and colour domain are independent',()=>{
 const a=R.build(main,{mode:'scatter'},900,560),b=R.build(main,{mode:'scatter',referenceLayers:[layer]},900,560);
 assert.equal(b.rendered,a.rendered);assert.equal(b.referenceLayers[0].faces,1);assert.equal(b.referenceLayers[0].points,4);
 assert.ok(b.shapes.some(s=>s.kind==='referenceSurface'&&s.fill==='#9ca3af'));
 assert.deepEqual(b.colourDomain,a.colourDomain);assert.ok(!a.shapes.some(s=>s.kind==='referencePoint'));
 assert.ok(R.svg(b).includes('#9ca3af'));
});
test('reference curves in 1D do not change primary series or colour',()=>{
 const o={type:'isotope',fixed:50,coordinate:'N',quantity:'c2',scale:'linear'},a=C.prepareChain(mainRows,o),b=C.prepareChain(rows.map(r=>({...r,source:'reference AME'})),o);
 const before=R.buildChain(a,{},900,560),after=R.buildChain(a,{referenceChains:[{id:'ame',style,chain:b}]},900,560);
 assert.equal(after.rendered,before.rendered);assert.equal(after.referenceRendered,2);assert.ok(after.shapes.some(x=>x.kind==='referenceCurve'));
 assert.equal(after.series.find(x=>x.id===before.series[0].id).colour,before.series[0].colour);
});
test('reference rows never enter a count histogram',()=>{
 const o={mode:'hist3d',histMetric:'count'},a=R.build(main,o,900,560),b=R.build(main,{...o,referenceLayers:[layer]},900,560);
 assert.deepEqual(b.bins,a.bins);assert.ok(!b.shapes.some(x=>x.kind==='referencePoint'));
});

test('reference layers convert compatible time and atomic-mass units, never dimensions',()=>{
 const half=[{key:'half_life_s',label:'Half-life',unit:'s'}];
 const h={columns:[{key:'c0',label:'Half-life (ms)',unit:'ms'}],rows:[{}]};
 const m=C.referenceAxisMapping(h,half,['c0']);assert.equal(m[0].source,'half_life_s');assert.equal(m[0].factor,1000);
 const x={id:'state',values:{half_life_s:{v:.005,s:.001,rawV:'0.005',rawS:'0.001'}}};
 const y=C.referenceRows([x],m,'states')[0];assert.equal(y.values.c0.v,5);assert.equal(y.values.c0.s,1);assert.equal(x.values.half_life_s.rawV,'0.005');
 assert.ok(Math.abs(C.referenceUnitFactor('μs','ns')-1000)<1e-10);assert.equal(C.referenceUnitFactor('min','s'),60);
 assert.equal(C.referenceUnitFactor('µu','u'),1e-6);
 for(const [a,b] of [['s','keV'],['MeV','keV/nucleon'],['u','eV'],['ms','fm']])assert.equal(C.referenceUnitFactor(a,b),null);
});
