const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const P=require('../static/js/physics'),S=require('../static/js/mass-surface');
const m=new Map(require('../static/data/ame2026.json').rows.filter(r=>!r[5]).map(([z,a,el,v,e])=>[z+','+(a-z),P.primitive('AME2026:'+(z*1000+a-z),v,e)]));
const get=(z,n)=>m.get(z+','+n);
test('OES V4.3 anchors, parity, uncertainty and continuity',()=>{
 let four=0,five=0;
 for(const id of m.keys()){
  const [z,n]=id.split(',').map(Number);
  if(z<8)continue;
  const r=S.evaluatePaper('oes_ro_n',z,n,get);
  if(!r)continue;
  four++;
  if(!get(z,n-1))continue;
  five++;
  assert.ok(Math.abs(r.v-P.pairingIndicator(get,z,n).v+P.pairingIndicator(get,z,n-2).v)<1e-7);
 }
 assert.deepEqual([four,five],[2151,2141]);
 const t=S.evaluatePaper('oes_t_n',86,126,get);
 assert.ok(Math.abs(t.v-131.5455)<1e-7&&Math.abs(t.diagonal-12.203222853)<1e-7&&Math.abs(t.bound-26.144)<1e-7);
});
test('OES covariance against explicit double sum on every supported Sn filter',async()=>{
 const b=fs.readFileSync('static/data/ame2026-covariance.bin');
 await P.installCovariance(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 const raw=require('node:zlib').inflateSync(b.subarray(4));
 const idx=new Map();
 for(let i=0;i<1491;i++)idx.set(raw.readUInt32LE(4*i),i);
 let tested=0;
 for(const [key,f] of Object.entries(S.paper)){
  const [Z,N]=[50,66],v=S.evaluatePaper(key,Z,N,get);
  if(!v)continue;
  const inputs=f.terms.map(([a,b,w])=>[idx.get((Z+N+a+b)*10000+(Z+a)*10),w,get(Z+a,N+b)]);
  let variance=0;
  for(const [i,w,t] of inputs)for(const [j,h,u] of inputs){
   if(i==null||j==null)variance+=t===u?w*h*t.e**2:0;
   else variance+=w*h*raw.readDoubleLE(1491*4+8*(Math.max(i,j)*(Math.max(i,j)+1)/2+Math.min(i,j)))*0.00093149410372**2;
  }
  if(inputs.some(r=>r[0]!=null))tested++;
  assert.ok(Number.isFinite(v.e)&&Math.abs(v.e-Math.sqrt(variance))<1e-7,key);
 }
 assert.ok(tested>0);console.log('OES AMDC covariance checks',tested);
});
