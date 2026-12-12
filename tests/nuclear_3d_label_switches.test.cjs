const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
test('independent source label switches preserve data and flag semantics in 2D and 3D',()=>{
 const d=C.importTable('Z,N,A,nuclide,state,value,sigma,value_raw,sigma_raw\n50,50,100,100Sn,g,32291,557,32291#,557#\n50,52,102,102Sn,g,23814,32,23814,32');
 const k=n=>d.columns.find(x=>x.label===n).key,p=C.prepare(d.rows,{keys:['N','Z','value'].map(k)}),original=JSON.stringify(p);
 for(const [mode,plane] of [['scatter','xy'],['scatter','xz'],['scatter','3d'],['heat-value','xy'],['hist3d','3d']]){
  const opts={mode,plane,labels:['N','Z','S₂ₙ'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',histMetric:'value',highlightNuclide:'100Sn[g]',highlightLabel:true,labelNames:true,labelValues:true,labelSigma:true,font:12};
  const get=o=>R.build(p,{...opts,...o},1200,820);
  const a=get({}),b=get({labelSigma:false}),c=get({labelValues:false}),e=get({labelNames:false}),z=get({labelNames:false,labelValues:false});
  const label=s=>s.shapes.find(q=>q.type==='text'&&q.kind==='highlight');
  assert.ok(label(a)?.text.includes('32291#')&&label(a)?.text.includes('557#'),mode+' '+plane);
  assert.ok(label(b)?.text.includes('32291#')&&!label(b)?.text.includes('557#'));
  assert.ok(label(c)?.text.includes('100Sn')&&!label(c)?.text.includes('32291'));
  assert.ok(label(e)?.text.includes('32291#')&&!label(e)?.text.includes('100Sn'));
  assert.equal(label(z),undefined);
  for(const s of [b,c,e,z]){assert.equal(s.rendered,a.rendered);assert.equal(s.highlightMarks,a.highlightMarks);assert.deepEqual(s.bins,a.bins);assert.deepEqual(s.colourDomain,a.colourDomain);}
 }
 assert.equal(JSON.stringify(p),original);
});
