const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../static/js/daily.js'),'utf8');
async function failure(hostname,pathname){
  const requests=[],children=[];
  const root={dataset:{lang:'fr',root:hostname==='users.jyu.fi'?'/~zgexy/':'/'},append(...a){children.push(...a)}};
  const context={window:{},document:{querySelectorAll:()=>[],createElement:tag=>({tag,listeners:{},addEventListener(name,fn){this.listeners[name]=fn;}})},location:{hostname,pathname,search:'?period=month&date=2026-12-06&group=date&q=private'},URL,URLSearchParams,AbortController,setTimeout,clearTimeout,fetch:async url=>{requests.push(url);throw Error('offline');}};
  vm.runInNewContext(source,context);
  await context.window.mountDaily(root);
  return {requests,children,root,location:context.location};
}
test('JYU tries canonical feed then local copy and shows direct link on failure',async()=>{
  const {requests,children,root,location}=await failure('users.jyu.fi','/~zgexy/daily/');
  assert.deepEqual(requests,['https://gezhuang0717.github.io/data/daily.json','/~zgexy/data/daily.json']);
  const a=children.find(x=>x.tag==='a');
  assert.equal(a.href,'https://gezhuang0717.github.io/daily/?period=month&date=2026-12-06&group=date');
  assert.match(a.textContent,/GitHub/);
  assert.equal(root.dataset.mounted,undefined);
  location.search='?period=week&date=2026-12-01&group=type&q=private';
  a.listeners.click();
  assert.equal(a.href,'https://gezhuang0717.github.io/daily/?period=week&date=2026-12-01&group=type');
});
test('GitHub uses own data and does not insert JYU fallback link',async()=>{
  const {requests,children}=await failure('gezhuang0717.github.io','/daily/');
  assert.deepEqual(requests,['/data/daily.json']);
  assert.equal(children.some(x=>x.tag==='a'),false);
});
