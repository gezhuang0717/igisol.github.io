// Exercise the real calculator module and data without a browser layout engine.
const assert=require('node:assert/strict');
global.window=globalThis;
require('../static/js/physics');require('../static/js/mass-surface');
global.fetch=async()=>({json:async()=>require('../static/data/ame2026.json')});
class El{
 constructor(){this.items=[];this.validity={valid:true};this.value='';}
 get valueAsNumber(){return Number(this.value)}
 add(x){this.items.push(x)}
 append(x){if(typeof x==='object')this.add(x)}
 insertRow(){const t=new El();this.add(t);return t}
 insertCell(){return this.insertRow()}
 replaceChildren(){this.items=[];this.textContent='';this.innerHTML=''}
 get firstChild(){return this.innerHTML}
}
const els={},get=id=>els[id]??=new El();
let input;
global.document={getElementById:get,createElement:()=>new El(),addEventListener:(k,fn)=>input=fn};
global.Option=class{constructor(l,k){this.value=k}};
for(const [id,v] of Object.entries({z:86,n:126,row:1,shift:1,custom:'0 -1 .5\n0 0 -1\n0 1 .5'}))get(id).value=v;
require('../static/oes/lab');
setImmediate(()=>{
 assert.match(get('value').textContent,/131.54550/);
 assert.match(get('error').textContent,/12.20322.*26.14400/);
 assert.equal(get('q').items.length,17);
 for(const opt of get('q').items){
  get('q').value=opt.value;input();
  assert.ok(get('terms').items.length>=3);
  assert.match(get('plot').innerHTML,/svg/);
  assert.doesNotMatch(get('plot').innerHTML,/NaN|undefined|Infinity/);
 }
 get('custom').value='0 0 1\n0 0 -1';input();assert.equal(get('save').disabled,true);
 for(const b of get('examples').items){b.onclick();assert.ok(get('plot').innerHTML)}
 console.log('17 choices, cancelled custom sum, 8 presets OK');
});
