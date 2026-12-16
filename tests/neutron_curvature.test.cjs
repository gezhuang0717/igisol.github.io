const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../static/js/mass-surface.js'),P=require('../static/js/physics.js');
const constants={MEn:P.constant(8071.31807),MEH:P.constant(7288.97108),MEa:P.constant(2424.916)};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' versus '+y);
test('odd and even signs, no interpolation, shared mass cancellation',()=>{
 const get=(z,n)=>P.primitive(z+':'+n,n**3,n===49?null:2,n===49);
 const s=S.create(()=>get,constants);
 for(const n of [50,51]){
  const d=s.derive(44,n);near(d.RN.v,6);near(d.RN_OES.v,n%2?-6:6);
  assert.equal(d.RN.est,n===51);
  if(n===50)near(d.RN.e,Math.sqrt(10));else assert.equal(d.RN.e,null);
 }
 for(let i=-3;i<=1;i++)assert.equal(S.create(()=>(z,n)=>n===50+i?null:get(z,n),constants).derive(44,50).RN,null);
});
for(const year of ['2020','2026'])test('AME'+year+' mass curvature against three independently evaluated S2n values',()=>{
 const rows=require('../static/data/ame'+year+'.json').rows;
 const data=new Map(rows.map(([z,a,e,v,u,f,g])=>[z+','+(a-z),P.primitive(z+','+(a-z),v,u,!!f,!!g)]));
 const get=(z,n)=>data.get(z+','+n),mass=(z,n)=>get(z,n)?.v;
 const surface=S.create(()=>get,constants);
 let count=0;
 for(const [z,a] of rows){
  const n=a-z,d=surface.derive(z,n);
  const sn=k=>mass(z,k-2)+2*mass(0,1)-mass(z,k);
  const ref=sn(n)-(sn(n-1)+sn(n+1))/2;
  if(!Number.isFinite(ref)){assert.equal(d.RN,null);assert.equal(d.RN_OES,null);continue;}
  near(d.RN.v,ref);near(d.RN_OES.v,(-1)**n*ref);assert.equal(d.RN.e,d.RN_OES.e);
  count++;
 }
 console.log(year,count);assert.ok(count>3000);
});
