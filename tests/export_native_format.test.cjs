const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('legacy PNG receives one PDF adapter; native Studio format actions remain untouched',()=>{
 const source=fs.readFileSync('static/js/zg-export.js','utf8'),added=[];
 const make=(label,studio=false)=>({textContent:label,dataset:{},className:'zg-btn',closest:()=>studio?{}:null,addEventListener(){},setAttribute(){},after(b){added.push([this,b]);}});
 const legacy=make('PNG'),studio=make('↓ PNG',true),pdf=make('↓ PDF',true);
 const ctx={window:{},document:{documentElement:{lang:'en'},readyState:'complete',body:{querySelectorAll:()=>[legacy,studio,pdf]},createElement:()=>make('')},MutationObserver:class{observe(){}}};
 vm.runInNewContext(source,ctx);
 assert.equal(added.length,1);assert.equal(added[0][0],legacy);assert.equal(added[0][1].dataset.pdfExport,'');
 assert.equal(studio.dataset.pdfReady,undefined);assert.equal(pdf.dataset.pdfReady,undefined);
});
