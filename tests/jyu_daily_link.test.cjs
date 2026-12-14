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
  location.search='?period=week&date=2026-12-01&group=type&tz=beijing&basis=published&q=private';
  a.listeners.click();
  assert.equal(a.href,'https://gezhuang0717.github.io/daily/?period=week&date=2026-12-01&group=type&tz=beijing&basis=published');
});
test('GitHub uses own data and does not insert JYU fallback link',async()=>{
  const {requests,children}=await failure('gezhuang0717.github.io','/daily/');
  assert.deepEqual(requests,['/data/daily.json']);
  assert.equal(children.some(x=>x.tag==='a'),false);
});

test('Daily date basis and timezone preserve calendar dates and reject missing or ambiguous dates',()=>{
 const start=source.indexOf('const DAILY_ZONES='),end=source.indexOf('window.mountDaily=',start),ctx={};
 vm.runInNewContext(source.slice(start,end),ctx);
 assert.equal(ctx.dailyCalendarDay('2026-12-13T23:30:00Z','utc'),'2026-12-13');
 assert.equal(ctx.dailyCalendarDay('2026-12-13T23:30:00Z','helsinki'),'2026-12-14');
 assert.equal(ctx.dailyCalendarDay('2026-12-13T23:30:00Z','beijing'),'2026-12-14');
 assert.equal(ctx.dailyCalendarDay('2026-12-13','beijing'),'2026-12-13');
 assert.equal(ctx.dailyCalendarDay('2026-02-29','utc'),null);
 assert.equal(ctx.dailyCalendarDay('2026-12-13T23:30:00','utc'),null);
 const e=[{date:'2026-12-14',published:'2026-12-13',type:'paper',source:'A',title:'Mass'},{date:'2026-12-14',type:'paper',source:'A',title:'Missing'},{date:'2026-12-12',published:'2026-12-11',type:'job',source:'B',title:'Mass'}];
 const f={basis:'published',tz:'utc',type:'paper',source:'A',facility:'all',q:'mass'};
 assert.deepEqual(Array.from(ctx.dailyCohort(e,f),r=>r.day),['2026-12-13']);
 assert.equal(ctx.dailyEntryDay(e[1],'published','utc'),null);
 assert.equal(ctx.dailyEntryDay(e[1],'collected','utc'),'2026-12-14');
});
