'use strict';
// Exercise the installed UI handlers without external storage or network.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const W=require('../static/js/nuclear-studio-workspace.js');
const src=fs.readFileSync(require.resolve('../static/js/nuclear-3d-ui.js'),'utf8');
const start=src.indexOf(' const syncTabMasses=(()=>{');
const end=src.indexOf('return sync;\n })();',start);
assert.ok(start>0&&end>start,'missing recovery controller');
assert.ok(src.includes('syncTabMasses();'),'not connected to the mass editor');
const code=src.slice(start,end+'return sync;\n })();'.length);
const raw='Z,N,A,nuclide,state,quantity,value,sigma,unit,input_kind,reference\n'+
 '50,81,131,131Sn,g,me,-77000.0,0,keV,hypothetical,synthetic\n'+
 '50,82,132,132Sn,g,me,-76500,,keV,hypothetical,synthetic';
const resolve=(z,n)=>(z===50&&[81,82].includes(n))?(z+n)+'Sn':null;

function studio(storage,site='/',year='2026'){
 const fields={};
 const el=()=>({dataset:{},style:{},append(){},after(){}});
 const mk=(_tag,opts)=>Object.assign(el(),opts);
 const scope={
  root:{dataset:{activeEvaluation:year,ame:site+'data/ame'+year+'.json?v=revision'}},
  document:{baseURI:'https://test.invalid/'},sessionStorage:storage,
  draftHeader:el(),workflowNav:{querySelector:el},WL:x=>x,W,
  api:{localMassReference:()=>({edition:'AME'+year,resolve})},
  parseMassDraft:W.parse,massText:{value:''},fileReceipt:el(),
  pendingInput:()=>false,ready:true,loading:false,massReading:false,mk,
  button:(key,_name,_panel,fn)=>fields[key]={...el(),click:fn},
  tickBox:()=>fields.opt=el()
 };
 const create=new Function(...Object.keys(scope),`
  let massValidated=null,massCheckedRaw='';
  function setMassDraft(raw){
   massText.value=raw;
   massCheckedRaw=raw;
   try{massValidated=W.massInputs(raw,api.localMassReference().resolve);}
   catch{massValidated=null;}
   syncTabMasses();
  }
  ${code}
  syncTabMasses();
  return {edit:setMassDraft,sync:syncTabMasses};
 `);
 scope.draftHeader.after=box=>fields.panel=box;
 const api=create(...Object.values(scope));
 return {...api, opt:fields.opt, text:scope.massText, restore:fields['restore-tab-masses'],
  forget:fields['forget-tab-masses'], state:()=>fields.panel.dataset.recoveryState,
  enable(on=true){fields.opt.checked=on;fields.opt.onchange();}};
}
function memory(){
 const map=new Map();
 return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
test('tab drafts start off, keep exact text and wait for an explicit empty-draft restore',()=>{
 const s=memory(),a=studio(s);
 a.edit(raw);
 assert.equal(a.state(),'off');
 assert.equal(s.map.size,0);
 a.enable();
 assert.equal(a.state(),'saved');
 const [[key,text]]=s.map;
 assert.equal(JSON.parse(text).raw,raw);
 a.edit(raw.replace('132Sn,g','132Sn,m'));
 assert.equal(a.state(),'unsaved');
 assert.equal(s.map.get(key),text);
 for(const other of [studio(s,'/traps.github.io/'),studio(s,'/igisol.github.io/'),studio(s,'/','2020')])
  assert.equal(other.state(),'off');
 const b=studio(s);
 assert.equal(b.state(),'available');
 assert.equal(b.text.value,'');
 b.edit(raw.replace('77000','77002'));
 assert.equal(b.state(),'occupied');
 assert.equal(b.restore.disabled,true);
 b.restore.click();
 assert.equal(b.text.value,raw.replace('77000','77002'));
 assert.equal(s.map.get(key),text);
 b.edit('');b.restore.click();
 assert.equal(b.text.value,raw);
 assert.equal(b.state(),'saved');
 assert.deepEqual(W.massInputs(b.text.value,resolve).map(r=>r.e),[0,null]);
 b.edit('');
 assert.equal(s.map.size,0);
 assert.equal(b.state(),'on');
 b.edit(raw);
 b.enable(false);
 assert.equal(s.map.size,0);
 assert.equal(b.text.value,raw);
});
test('incompatible, malformed or tampered storage cannot replace a draft',()=>{
 const s=memory(),a=studio(s);
 a.edit(raw);a.enable();
 const [[key,text]]=s.map;
 for(const bad of ['{',text.replace('132Sn,g','132Sn,m'),text.replace('AME2026','AME2020'),text.replace('"rows":2','"rows":7')]){
  s.setItem(key,bad);
  const x=studio(s);
  assert.equal(x.state(),'invalid');
  assert.equal(x.restore.disabled,true);
  x.restore.click();
  assert.equal(x.text.value,'');
  x.forget.click();
  assert.equal(s.map.size,0);
 }
 s.setItem(key,text);
 const b=studio(s);
 s.setItem(key,text.replace('77000','80000'));
 b.restore.click();
 assert.equal(b.text.value,'');
 assert.equal(b.state(),'unavailable');
 assert.notEqual(s.getItem(key),text);
});
test('blocked storage, full storage and failed deletion leave the editor intact',()=>{
 const err=()=>{throw Error('Storage unavailable');};
 const denied=studio({getItem:err});
 denied.edit(raw);
 assert.equal(denied.state(),'unavailable');
 assert.equal(denied.text.value,raw);
 const s=memory(),a=studio(s);
 a.edit(raw);a.enable();
 const [[key,text]]=s.map;
 s.setItem=err;
 a.edit(raw.replace('77000','77002'));
 assert.equal(a.state(),'unavailable');
 assert.equal(s.map.get(key),text);
 assert.equal(a.text.value,raw.replace('77000','77002'));
 s.removeItem=err;
 a.forget.click();
 assert.equal(a.state(),'unavailable');
 assert.equal(s.map.get(key),text);
});
