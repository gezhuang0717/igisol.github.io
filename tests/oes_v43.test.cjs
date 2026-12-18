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
 let count=0,full=0,partial=0,uncovered=0,invalid=0,changed=0,worst=0;
 for(const id of m.keys()){
  const [Z,N]=id.split(',').map(Number);
  if(Z<8)continue;
  for(const [key,f] of Object.entries(S.paper)){
   const v=S.evaluatePaper(key,Z,N,get);if(!v)continue;
   const rows=f.terms.map(([a,b,w])=>[idx.get((Z+N+a+b)*10000+(Z+a)*10),w,get(Z+a,N+b)]);
   const covered=rows.filter(t=>t[0]!=null).length;
   if(!covered)uncovered++;else if(covered===rows.length)full++;else partial++;
   assert.equal(P.covarianceCoverage(v).covered,covered);
   let variance=0;
   for(const [i,w,t] of rows)for(const [j,h,u] of rows){
    if(i==null||j==null)variance+=t===u?w*h*t.e**2:0;
    else variance+=w*h*raw.readDoubleLE(1491*4+8*(Math.max(i,j)*(Math.max(i,j)+1)/2+Math.min(i,j)))*0.00093149410372**2;
   }
   if(v.e==null){assert.ok(variance<0);invalid++}
   else{const delta=Math.abs(v.e-Math.sqrt(Math.max(0,variance)));assert.ok(delta<1e-7,key);worst=Math.max(worst,delta)}
   P.setCovarianceEnabled(false);const diag=S.evaluatePaper(key,Z,N,get);P.setCovarianceEnabled(true);
   assert.equal(v.v,diag.v);assert.ok(Math.abs(diag.e-v.diagonal)<1e-7);
   if(v.e!=null&&Math.abs(v.e-diag.e)>1e-7)changed++;
   count++;
  }
 }
 assert.equal(count,30146);
 console.log('OES GRID',JSON.stringify({count,full,partial,uncovered,invalid,changed,worst}));
 assert.ok(tested>0);console.log('OES AMDC covariance checks',tested);
});

test('Bilingual OES definitions and shell-gap half-difference on both axes',()=>{
 const names={"r": ["Two-neutron separation-energy residual", "双中子分离能残差"], "ro": ["Same-parity OES increment", "同奇偶性奇偶交错增量"], "k": ["Shell-gap half-difference", "双中子壳隙半差"], "a": ["Parity-averaged OES increment", "奇偶平均交错增量"], "g": ["Parity-averaged OES curvature", "奇偶平均交错曲率"], "cd": ["Transverse OES contrast", "跨链奇偶交错对比量"], "c": ["Change in transverse OES contrast", "跨链奇偶交错对比量的增量"], "t": ["Cross-shell OES difference", "跨壳奇偶交错差"]};
 for(const [id,f] of Object.entries(S.paper)){
   const family=id.split('_')[1],p=f.axis==='Z';
   assert.equal(f.en,names[family][0].replace('neutron',p?'proton':'neutron'));
   assert.equal(f.zh,names[family][1].replace('中子',p?'质子':'中子'));
   assert.ok(f.explainEN.length>50&&f.explainZH.length>20);
 }
 for(const axis of ['n','p']){
   let checks=0;
   for(const id of m.keys()){
    const [z,n]=id.split(',').map(Number),f=S.evaluatePaper('oes_k_'+axis,z,n,get);
    if(!f)continue;
    const mass=i=>get(z+(axis==='p'?i:0),n+(axis==='n'?i:0)).v;
    const gap=i=>mass(i-2)-2*mass(i)+mass(i+2);
    assert.ok(Math.abs(f.v-(gap(0)-gap(-1))/2)<1e-7);checks++;
   }
   assert.ok(checks>1500);console.log('K identity',axis,checks);
 }
});

test('One entry per OES quantity, localized names and independent input counts',()=>{
 const vm=require('node:vm');
 for(const lang of ['en','zh-Hans','de','fi','ja','fr']){
  const ctx={document:{documentElement:{lang}}};
  vm.runInNewContext(fs.readFileSync('static/js/mass-surface.js','utf8'),ctx);
  const surface=ctx.ZGMassSurface;
  const html=surface.popup({},null,P,'oes_r_n');
  assert.equal((html.match(/data-filter=/g)||[]).length,16);
  assert.equal((html.match(/ open/g)||[]).length,1);
  assert.doesNotMatch(html,/Midpoint residual|\d+ ME\b|\(x|\(y/);
  if(lang==='en')assert.doesNotMatch(html,/[一-龥]/);
  if(lang!=='en')assert.doesNotMatch(html,/Two-neutron|Missing input|Mass excesses used/);
  for(const [id,f] of Object.entries(surface.paper)){
   assert.equal(html.split('data-filter="'+id+'"').length,2);
   assert.ok(f.formula.startsWith(f.symbol+'('),id);
   assert.ok(f.inputs.endsWith(' '+f.terms.length));
   assert.deepEqual(JSON.parse(JSON.stringify(f.terms)),S.paper[id].terms);
  }
  assert.equal(surface.filters.RN.formula,surface.paper.oes_r_n.formula);
 }
});
