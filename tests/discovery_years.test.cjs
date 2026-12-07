const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const old=JSON.parse(fs.readFileSync('static/data/nubase2020.json')),now=JSON.parse(fs.readFileSync('static/data/nubase2026.json')),overlay=JSON.parse(fs.readFileSync('static/data/discovery-years-2020.json'));
test('historical discovery years are exact archived values; no 2026 dates inferred',()=>{
 const expected=old.rows.filter(r=>Number.isInteger(r[9])&&r[9]>0&&r[9]<=2020).map(r=>[r[0],r[1],r[9]]);
 assert.deepEqual(overlay.rows,expected);assert.match(overlay.source,/NUBASE2020/);
 const m=new Map(overlay.rows.map(([z,n,y])=>[z*1000+n,y]));
 assert.equal(now.rows.filter(r=>m.has(r[0]*1000+r[1])).length,3340);
 assert.equal(now.rows.filter(r=>Number.isInteger(r[9])).length,0);
 const src=fs.readFileSync('static/js/nuclide-chart.js','utf8');
 const ctx={EDITION:{year:'2026'},historicalYears:m,key:(z,n)=>z*1000+n};
 vm.runInNewContext(src.slice(src.indexOf('  function discoveryYear('),src.indexOf('  function loadDiscoveryYears(')),ctx);
 assert.equal(ctx.discoveryYear(now.rows.find(r=>r[0]===1&&r[1]===0)),1920);
 assert.equal(ctx.discoveryYear(now.rows.find(r=>!m.has(r[0]*1000+r[1]))),null);
 assert.equal(ctx.discoveryYear({0:1,1:0,mo:true}),null);
});
