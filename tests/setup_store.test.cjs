const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),src=read('static/js/setup-store.js');
// The page itself is not needed for links and files: only the language and an "unfinished" document.
function load(lang='en'){const window={};new Function('window','document','addEventListener','location',src)(window,{documentElement:{lang},readyState:'loading'},()=>{},{hash:''});return window.ZGSetup;}
test('all words exist in six languages with the same placeholders',()=>{
 for(const [k,v] of Object.entries(load().TEXT)){assert.equal(v.length,6,k);for(const s of v){assert.ok(typeof s==='string'&&s,k);assert.deepEqual([...s.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort(),[...v[0].matchAll(/\{\w+\}/g)].map(m=>m[0]).sort(),k);}for(const i of [1,4])assert.match(v[i],/[\u3040-\u30ff\u4e00-\u9fff]/,k);}
});
test('a link returns exactly the values it was made from, compressed and plain',async()=>{
 const Z=load(),d={tool:'g-mr/advanced',values:{ion:'133Cs¹⁺ – µs 质量',laps:'500',log:true,list:['a','b'],empty:''},apps:[{S:{x:1.25e-9,off:false},rows:[[1,2],[3,4]]}]},z=await Z.encode(d),b=await Z.decode(z[0],z.slice(1));
 assert.equal(z[0],'z');assert.match(z,/^[\w-]+$/);assert.equal(b.tool,d.tool);assert.deepEqual(b.values,d.values);assert.deepEqual(b.apps,d.apps);
 const j=Buffer.from(JSON.stringify({t:d.tool,v:d.values,a:d.apps})).toString('base64url'),c=await Z.decode('j',j);assert.deepEqual(c.values,d.values);
 await assert.rejects(Z.decode('z','AAAA'));
});
test('only files of these tools are accepted',()=>{
 const Z=load(),one={format:'zg-setup',version:1,tool:'g-mr/advanced',values:{},apps:[]},tool={host:{id:'g-tof'},tabs:false};
 assert.equal(Z.check(one,tool).length,1);assert.equal(Z.check({format:'zg-setups',tools:[one,null,{x:1}]},tool).length,1);
 for(const bad of [null,1,'x',[],{},{format:'other',tool:'g-mr'},{format:'zg-setups'},{controls:{a:1},model:'unknown'}])assert.equal(Z.check(bad,tool).length,0,JSON.stringify(bad));
});
test('every page with tools loads the file once, and the tools give their own data',()=>{
 const part=read('layouts/_partials/zg/setup-store.html');assert.match(part,/if not \(\.Page\.Store\.Get "zg-setup-store"\)/);assert.match(part,/\.Page\.Store\.Set "zg-setup-store" true/);assert.match(read('layouts/_partials/zg/page-words.html'),/\.Page\.Store\.Get "zg-page-words"/);
 for(const f of ['games','lab','nuclide-chart'])assert.equal(read(`layouts/_shortcodes/${f}.html`).split('partial "zg/setup-store.html"').length,2,f);
 for(const f of ['periodic-table','measure-lab','calibration','workbenches'])assert.match(read(`static/js/${f}.js`),/zgSetup/,f);
 const m=read('static/js/measure-lab.js'),tools=m.match(/const RUN = \{([^}]*)\}/)[1].split(',').length;assert.equal(m.split('root.zgKeep = c.keep').length-1,tools,'every tool of "Measure the mass" can be saved');
});
