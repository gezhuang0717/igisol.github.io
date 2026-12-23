const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/physics.js'),raw=fs.readFileSync(__dirname+'/../static/data/ame2026-covariance.bin');
const mass=(id,e)=>P.primitive('AME2026:'+id,0,e),pair=()=>P.combine([1,mass(82124,1)],[2,mass(1,1)],[-1,mass(82126,1)]).e;
test('the AMDC covariance is off until asked for, can be switched off again, and a failed download can be retried',async()=>{
  const real=globalThis.fetch,warn=console.warn;let calls=0,fail=true;console.warn=()=>{};
  globalThis.fetch=async()=>{calls++;if(fail)throw Error('offline');return {ok:true,arrayBuffer:async()=>Uint8Array.from(raw).buffer};};
  globalThis.location={href:'https://example.test/'};
  try{
    const independent=Math.sqrt(6),url='https://example.test/data/ame2026.json';
    assert.equal(P.covarianceActive(),false);assert.ok(Math.abs(pair()-independent)<1e-12);assert.equal(calls,0);
    assert.equal(await P.useCovariance(true,url),false);assert.equal(calls,1);assert.equal(P.covarianceActive(),false);
    fail=false;assert.equal(await P.useCovariance(true,url),true);assert.equal(calls,2);assert.equal(pair().toFixed(4),'0.1083');
    assert.equal(await P.useCovariance(false),false);assert.ok(Math.abs(pair()-independent)<1e-12);
    assert.equal(await P.useCovariance(true,url),true);assert.equal(calls,2);assert.equal(pair().toFixed(4),'0.1083');
  }finally{delete globalThis.location;globalThis.fetch=real;console.warn=warn;}
});
