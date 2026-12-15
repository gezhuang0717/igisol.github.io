const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
test('automatic outward range, exact mode, manual override and signed domains',()=>{
 const d=[6562,32291],q={method:'equal',count:9,roundOut:true},m=C.colourMapping(d,q);
 assert.deepEqual(m.domain,[6000,33000]);assert.deepEqual(m.edges,[9000,12000,15000,18000,21000,24000,27000,30000]);
 for(const method of ['continuous','equal','quantile']){
  assert.deepEqual(C.colourMapping(d,{...q,method,roundOut:false}).domain,d);
  assert.deepEqual(C.colourMapping(d,{...q,method,lo:6201,hi:33500}).domain,[6201,33500]);
 }
 assert.deepEqual(C.colourMapping(d,{...q,method:'manual',edges:[1.23456789]}).edges,[1.23456789]);
 for(const pair of [[-32291,-6562],[-.001,.002345],[1e-8,3e-8],[0,1],[9,9],[1e8,1e8+.001]])for(let count=2;count<=20;count++)for(const method of ['equal','continuous','zero','quantile']){
  const a=C.colourMapping(pair,{...q,method,count});
  assert.ok(a.domain[0]<=pair[0]&&pair[1]<=a.domain[1]);
  if(method==='zero')assert.equal(-a.domain[0],a.domain[1]);
 }
});
test('readable indices and legend preserve original physical breaks',()=>{
 const mapping=C.colourMapping([6562,32291],{method:'equal',count:9}),meta={mapping,domain:mapping.domain,title:'S₂ₙ · S₂ₚ (keV)',palette:'viridis'};
 const bar=R.standaloneColourBar(meta),svg=R.svg(bar);
 assert.match(svg,/>2n<\/tspan>/);assert.match(svg,/>2p<\/tspan>/);
 assert.equal(bar.ticks[0].label,'9420.8');assert.equal(R.colourBarTable(meta).rows[0][7],mapping.edges[0]);
});
