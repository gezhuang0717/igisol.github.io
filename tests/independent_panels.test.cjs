const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/independent-panels.js');
test('panel links accept nuclei and explicit states without paths or HTML',()=>{
 assert.deepEqual(C.parse('116Sn:1'),{nuclide:'116Sn',state:1});assert.deepEqual(C.parse('116mSn'),{nuclide:'116Sn',state:1});
 for(const bad of ['https://other/','<svg>','../lab','116Sn&x=1','116Sn:999',''])assert.equal(C.parse(bad),null);
 assert.equal(C.selection('?panels=116Sn,118Sn,120Sn,122Sn,124Sn').length,4);
 assert.equal(C.selection('?panels=116Sn,bad,118Sn').length,2);
});
test('panel browser saves are isolated from normal Lab and other panels',()=>{
 assert.equal(C.storageKey(''),'traps.measured-masses.v1');
 const a=C.storageKey('?panelId=one'),b=C.storageKey('?panelId=two');
 assert.notEqual(a,b);assert.notEqual(a,C.storageKey(''));
 assert.equal(C.storageKey('?panelId=../bad'),C.storageKey(''));
});
test('panel frames and full-page links retain the selected edition and every site prefix',()=>{
 for(const prefix of ['/','/igisol.github.io/','/~zgexy/'])for(const year of ['2020','2026']){
  const parent='https://example.test'+prefix+'en/lab/?evaluation='+year+'&panels=116Sn,118Sn';
  for(const page of ['lab/','lab-panel/']){
   const url=new URL(C.panelURL(prefix+'en/'+page,parent,{nuclide:'133Xe',state:1},'isolated-1'));
   assert.equal(url.pathname,prefix+'en/'+page);
   assert.equal(url.searchParams.get('evaluation'),year);
   assert.equal(url.searchParams.get('nuclide'),'133Xe');assert.equal(url.searchParams.get('state'),'1');
   assert.equal(url.searchParams.get('panelId'),'isolated-1');
   assert.equal(url.searchParams.has('panels'),false,'a child must not recursively open its parent panels');
  }
 }
 assert.equal(new URL(C.panelURL('/lab-panel/','https://example.test/lab/',{nuclide:'116Sn',state:0},'one')).searchParams.get('evaluation'),'2026');
 assert.throws(()=>C.panelURL('/lab-panel/','https://example.test/lab/?evaluation=2024',{nuclide:'116Sn',state:0},'one'),/Unsupported/);
});
test('an explicitly changed child edition survives opening and sharing',()=>{
 const child=C.parse('133Xe:1@2020');
 assert.deepEqual(child,{nuclide:'133Xe',state:1,evaluation:'2020'});
 const parent='https://example.test/igisol.github.io/lab/?evaluation=2026';
 assert.equal(new URL(C.panelURL('/igisol.github.io/lab/',parent,child,'a')).searchParams.get('evaluation'),'2020');
 const shared=C.shareSpec(child,'2026');assert.equal(shared,'133Xe:1@2020');
 assert.deepEqual(C.selection('?panels='+encodeURIComponent(shared))[0],child);
 assert.equal(C.shareSpec(child,'2020'),'133Xe:1');
 assert.equal(C.parse('133Xe:1@2024'),null);
});
test('panel nuclear aliases retain the chosen excited state instead of becoming a ground state',()=>{
 for(const name of ['133mXe','133Xe[m]','133Xe:1'])assert.deepEqual(C.parse(name),{nuclide:'133Xe',state:1});
 assert.deepEqual(C.parse('116m2Sn'),{nuclide:'116Sn',state:2});
 assert.deepEqual(C.parse('1n'),{nuclide:'1n',state:0});
 assert.equal(C.parse('133mXe:2'),null,'conflicting explicit state designations must not be silently resolved');
});
