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

test('reviewed quantity identity and manual fallback for descriptive imported labels',()=>{
 const q={columns:[{key:'c0',label:'value',unit:'keV'}],rows:[{},{}],observableLabel:'JYFLTRAP selected measurements'};
 const refs=[{key:'me',label:'ME',unit:'MeV'},{key:'s2n',label:'S₂ₙ',unit:'MeV'},{key:'ex',label:'Eₓ',unit:'keV'}];
 const aliases={me:'Mass excess',s2n:'S₂ₙ',ex:'Excitation energy'};
 assert.equal(C.referenceAxisMapping(q,refs,['c0'],aliases),null);
 assert.equal(C.referenceAxisMapping(q,refs,['c0'],aliases,'me')[0].source,'me');
 assert.equal(C.referenceAxisMapping({...q,referenceQuantityId:'ex'},refs,['c0'],aliases,'me')[0].source,'ex');
 assert.equal(C.referenceAxisMapping({...q,observableLabel:'Excitation energy'},refs,['c0'],aliases,'me')[0].source,'ex');
 assert.equal(C.referenceAxisMapping({...q,observableLabel:'Excitation energy'},refs.slice(0,2),['c0'],aliases,'me'),null);
});
test('partial declarations or conflicting authoritative metadata cannot create an overlay',()=>{
 const q={columns:[{key:'c0',label:'value',unit:'keV'}],rows:[{quantity:'s2n'},{}],observableLabel:'S₂ₙ'};
 const refs=[{key:'s2n',label:'S₂ₙ',unit:'MeV'},{key:'me',label:'ME',unit:'MeV'}],aliases={s2n:'S₂ₙ',me:'Mass excess'};
 assert.equal(C.referenceAxisMapping(q,refs,['c0'],aliases,'s2n'),null);
 assert.equal(C.referenceAxisMapping({...q,rows:[{quantity:'s2n'}],referenceQuantityId:'me'},refs,['c0'],aliases),null);
 assert.equal(C.referenceAxisMapping({...q,rows:[{quantity:'s2n'}],observableLabel:'ME'},refs,['c0'],aliases,'me')[0].source,'s2n');
});
test('NUBASE state identity and unknown uncertainty survive conversion and remain independent',()=>{
 const r={...rr(47,47,1),id:'47-47-1',state:'m',catalogueState:'47-47-1',source:'NUBASE2026',values:{ex:{v:1.2,s:null,estimated:true,sigmaEstimated:false,basis:'Evaluated state'}}};
 const out=C.referenceRows([r],[{target:'c0',source:'ex',factor:1000}],'states')[0];
 assert.equal(out.state,'m');assert.equal(out.catalogueState,'47-47-1');assert.equal(out.values.c0.v,1200);assert.equal(out.values.c0.s,null);assert.equal(out.values.c0.estimated,true);assert.equal(r.values.ex.v,1.2);
});
