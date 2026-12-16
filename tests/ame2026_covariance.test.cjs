const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/physics.js');
const raw=fs.readFileSync(__dirname+'/../static/data/ame2026-covariance.bin');
const mass=(id,e=1)=>P.primitive('AME2026:'+id,0,e);
test('AMDC lower triangle, neutron multiplicity, sign, aliases, coverage and file integrity',async()=>{
  assert.equal(P.covarianceReady(),false);
  await assert.rejects(P.installCovariance(new ArrayBuffer(16)));
  await P.installCovariance(Uint8Array.from(raw).buffer);
  // 206Pb + 2n - 208Pb, six distinct entries transcribed from covariance.mas26.
  const expected=Math.sqrt(13706.862+4*.22302790+199.04462-4*.44100270-2*197.80832-4*.00072396302)*.00093149410372;
  for(const [a,b,n] of [[82124,82126,1],['82-124-0','82-126-0','0-1-0']]){
    const s=P.combine([1,mass(a)],[2,mass(n)],[-1,mass(b)]);
    assert.ok(Math.abs(s.e-expected)<1e-14);
    assert.equal(s.e.toFixed(4),'0.1083');
    const mixed=P.combine([1,s],[1,P.primitive('NUBASE2026:Ex:82-126-1',0,2)]);
    assert.match(mixed.uncertainty_model,/independent/);
    assert.ok(Math.abs(mixed.e-Math.hypot(expected,2))<1e-14);
    assert.equal(P.combine([1,s],[-1,s]).e,0);
    assert.equal(P.combine([1,s],[1,mass(88888,null)]).e,null);
  }
  assert.equal(P.combine([1,P.primitive('AME2020:82126',0,3)]).e,3);
  assert.equal(P.combine([1,P.primitive('local:82126',0,4)]).e,4);
});
test('published catalogue uncertainties and corrected 160Os states survive matrix loading',async()=>{
  await P.installCovariance(Uint8Array.from(raw).buffer);
  const a=require('../static/data/ame2026.json'), s=require('../static/data/nuclear-states2026.json');
  const catalogue=P.catalogue(s,a);
  for(const [,A,symbol,,sigma] of a.rows){
    const atom=catalogue.atom(A,symbol,0);
    if(sigma!=null) assert.ok(Math.abs(atom.value.e*P.C.uKeV-sigma)<1e-8);
  }
  assert.deepEqual(s.states.filter(r=>r.Z===76&&r.A===160).map(r=>[r.half_life.value,r.half_life.uncertainty,r.half_life.unit]),[[210,50,'us'],[45,12,'us']]);
});
