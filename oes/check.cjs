const assert=require('node:assert/strict'),fs=require('fs');
const S=require('../static/js/mass-surface.js'),P=require('../static/js/physics.js');
// Display cleanup must not hide a small nonzero number or alter meaningful digits.
for(const [x,y] of [[0.1+0.2,'0.3'],[0,'0'],[null,'—'],[undefined,'—'],[NaN,'—'],[Infinity,'—'],[1e-12,'1e-12'],[-12345.6789,'-12345.6789'],[Math.PI,String(Math.PI)]])assert.equal(S.formatDisplay(x),y);
// The all-other chain menu is derived from live options, preserving the original OES panel.
const group={tagName:'OPTGROUP',label:'Separation energies'};
const option=(value,textContent,parentElement,disabled=false)=>({value,textContent,parentElement,disabled,title:'test formula'});
const fixture={options:[...Object.keys(S.paper).map(k=>option(k,k,group)),option('sn','Sₙ',group),option('s2n','S₂ₙ',group),option('sn','duplicate',group),option('me','ME',null),option('mine','User data',{tagName:'OPTGROUP',label:'Data',disabled:true}),option('','placeholder',null)]};
const other=S.otherChainGroups(fixture);
assert.deepEqual(other.flatMap(g=>g.options.map(o=>o.key)),['sn','s2n','me','mine']);
assert.deepEqual(other.map(g=>g.label),['Separation energies','Other','Data']);
assert.equal(other[2].options[0].disabled,true);
assert.equal(other[0].options[0].title,'test formula');
const menu=require('../static/js/mass-quantity-menu.js');
assert.deepEqual(menu.groups.oes.slice().sort(),Object.keys(S.paper).sort());
const base=process.argv[2]||'V4_3_full/data';
const masses=new Map();
for(const l of fs.readFileSync(base+'/mass_1.mas26','latin1').trimEnd().split('\n').slice(36)){
 if(l.slice(28,54).includes('#'))continue;
 const z=+l.slice(9,14),n=+l.slice(4,9),id=z+','+n;
 masses.set(id,P.primitive(id,+l.slice(28,42),+l.slice(42,54)));
}
const get=(z,n)=>masses.get(z+','+n);
const surface=S.create(()=>get,{MEn:get(0,1),MEH:get(1,0),MEa:get(2,2)});
let four=0,five=0,max=0,checks=0;
function near(a,b){
 assert(Number.isFinite(a)&&Number.isFinite(b));
 max=Math.max(max,Math.abs(a-b));assert(Math.abs(a-b)<1e-7,[a,b].join(' vs '));checks++;
}
for(const id of masses.keys()){
 const [z,n]=id.split(',').map(Number);
 if(z<8)continue;
 const v=S.evaluatePaper('oes_r_n',z,n,get);
 if(!v)continue;
 four++;
 if(!get(z,n-1))continue;
 five++;
 const m=i=>get(z,n+i).v,s=i=>m(i-2)-m(i)+2*get(0,1).v;
 near(v.v,s(0)-(s(-1)+s(1))/2);
 near((-1)**n*v.v,P.pairingIndicator(get,z,n).v-P.pairingIndicator(get,z,n-2).v);
}
assert.equal(four,2151);assert.equal(five,2141);
const rows=fs.readFileSync(base+'/endpoint.csv','utf8').trim().split('\n').slice(1);
assert.equal(rows.length,60);
for(const line of rows){
 const [n,z,value,diag,bound]=line.split(',').map(Number);
 const t=surface.derive(z,n).oes_t_n;
 near(t.v,value);near(t.diagonal,diag);near(t.bound,bound);
}
// Independent response to every basis mass, including all cancelled terms.
for(const [key,f] of Object.entries(S.paper)){
 for(const z of [40,41])for(const n of [58,59]){
 const p=f.axis==='Z',x=p?z:n;
 const weights=[];
 for(let a=-3;a<=4;a++)for(let b=-1;b<=1;b++){
 const m=(i,j=0)=>+(i===a&&j===b);
 const s=(i,j)=>m(i-2,j)-m(i,j);
 const r=(i,j=0)=>s(i,j)-(s(i-1,j)+s(i+1,j))/2;
 const o=(i,j)=>r(i,j)*(-1)**(x+i);
 const d=(i,j=0)=>(m(i+1,j)-2*m(i,j)+m(i-1,j))*(-1)**(x+i)/2;
 const avg=i=>(o(i)+o(i+1))/2,cd=i=>d(i)-(d(i,-1)+d(i,1))/2;
 const w={r:r(0),ro:o(0),k:r(0)+r(1),a:avg(0),g:avg(2)-avg(0),cd:cd(0),c:cd(0)-cd(-2),t:d(2)-d(-2)}[key.split('_')[1]];
 const u=z+(p?a:b),v=n+(p?b:a);
 const t=S.evaluatePaper(key,z,n,(i,j)=>P.primitive(i+','+j,+(i===u&&j===v),1));
 near(t.v,w);if(w)weights.push(w);
 }
 const t=S.evaluatePaper(key,z,n,(i,j)=>P.primitive(i+','+j,0,1));
 near(t.e,Math.hypot(...weights));near(t.bound,weights.reduce((a,b)=>a+Math.abs(b),0));
 assert.equal(weights.length,f.terms.length);
 assert.equal(S.evaluatePaper(key,z,n,()=>null),null);
 const missing=S.evaluatePaper(key,z,n,(i,j)=>P.primitive(i+','+j,1,null));
 assert.equal(missing.bound,null);assert.equal(missing.e,null);
 }}
console.log({four,five,endpoints:rows.length,checks,max});
