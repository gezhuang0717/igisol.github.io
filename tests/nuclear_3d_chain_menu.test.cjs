const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('static/js/mass-surface.js','utf8');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.classList={add(){}};this.value='';this.listeners=[]}
 append(...nodes){this.children.push(...nodes)}
 insertBefore(node,ref){this.children.splice(this.children.indexOf(ref),0,node)}
 get firstChild(){return this.children[0]||this.textNode}
 set textContent(s){this.textNode={textContent:s}}
 get textContent(){return this.textNode?.textContent||this.children.map(n=>n.textContent).join('')}
 querySelector(tag){return this.children.find(n=>n.tag===tag)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 addEventListener(name,fn){if(name==='change')this.listeners.push(fn)}
 dispatchEvent(){this.listeners.forEach(f=>f())}
 closest(){return null}
 focus(){}
}
for(const lang of ['en','zh','de','fi','ja','fr'])test('OES chain menu and help '+lang,()=>{
 const window={document:{baseURI:'https://example.org/',documentElement:{lang},createElement:t=>new Element(t),createTextNode:s=>({textContent:s})},ZGPhysics:require('../static/js/physics.js'),ZGAMEEvaluated:require('../static/js/ame-evaluated.js')};
 vm.runInNewContext(source,{window,URL,Event});
 const M=window.ZGMassSurface,q=new Element('select'),keys=Object.keys(M.paper);
 assert.equal(keys.length,16);
 q.options=[...keys,...Array.from({length:68},(_,i)=>'other'+i)].map(value=>({value,textContent:value,parentElement:{label:'group'}}));
 let box;
 M.chainPanel({after(){},before(x){box=x}},q,'/calc/',()=>[50,82],k=>k);
 const items=box.querySelector('div').children.filter(e=>e.tag==='details');
 assert.equal(items.length,84);
 for(const [i,item] of items.entries()){
  const key=q.options[i].value,button=item.querySelector('button');
  assert.equal(item.firstChild.tag,'summary');
  if(i<16){assert.equal(item.dataset.oesKey,key);assert(item.textContent.includes(M.paper[key].formula))}
  button.onclick();assert.equal(q.value,key);assert.equal(button['aria-pressed'],'true');
 }
});
