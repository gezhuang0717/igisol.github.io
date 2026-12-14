const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const {rows}=C.importTable('Z,N,state,source,value,sigma\n50,50,g,A,1,.1\n50,51,g,A,2,.2\n51,50,g,A,3,.3\n51,51,g,A,4,.4');
const options={type:'isotope',fixed:50,extraChains:'51,50',quantity:'c4'};
const d=C.prepareChain(rows,options);
test('multiple chains do not join equal coordinates across Z, N or A',()=>{
 for(const [type,fixed,extraChains,axis] of [['isotope',50,'51,50','Z'],['isotone',50,'51','N'],['isobar',100,'101,102','A']]){
  const c=C.prepareChain(rows,{...options,type,fixed,extraChains});
  assert.equal(c.points.length,4);assert.equal(c.series.length,type==='isobar'?3:2);
  assert.equal(c.ambiguous,0);
  for(const s of c.series)for(const [a,b] of s.segments)assert.equal(a.row[axis],b.row[axis]);
  const t=C.chainExportRows(c,'Q','keV',[]);
  for(const r of t.rows)assert.equal(r[t.headers.indexOf('chain_fixed')],r[t.headers.indexOf(axis)]);
 }
 assert.throws(()=>C.prepareChain(rows,{...options,extraChains:'51.5'}));
});
test('zoom, ring and labels are independent of data exports',()=>{
 const snapshot=JSON.stringify(C.chainExportRows(d,'Q','keV',[]));
 const scene=R.buildChain(d,{selectedRow:rows[0],selectionRing:true,selectionLabel:true,errors:false});
 assert.ok(scene.shapes.some(s=>s.kind==='chainSelection'));assert.equal(scene.errorBars,0);
 const zoom=R.buildChain(d,{viewport:{zoom:2,x:0,y:0},errors:true});
 assert.equal(zoom.errorBars,4);assert.ok(zoom.rendered<scene.rendered);
 assert.ok(Math.abs((zoom.domains[0][1]-zoom.domains[0][0])*2-(scene.domains[0][1]-scene.domains[0][0]))<1e-10);
 assert.equal(JSON.stringify(C.chainExportRows(d,'Q','keV',[])),snapshot);
});
test('reference errors require the reference switch and corresponding axis switch',()=>{
 const references=[{id:'ref',style:{mode:'points',colour:'#223344',opacity:.8},chain:d}];
 const count=o=>R.buildChain(d,{referenceChains:references,...o}).errorBars;
 assert.equal(count({}),4);assert.equal(count({referenceErrors:true}),8);
 assert.equal(count({referenceErrors:true,errors:false}),0);
});
test('private data windows remain private in popup sessions',()=>{
 const options={chainParity:'ee',chainMaxSigma:0.23,chainExtraZ:'50,52',chainFlagOnly:true,chainZoom:2};
 for(const source of ['local','ame']){
  const s=C.sanitizePopupSettings({...options,source}).settings;
  for(const k of Object.keys(options))assert.equal(s[k],source==='local'?undefined:String(options[k]));
 }
});
