const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('static/js/nuclide-chart.js','utf8');
const ctx={};vm.runInNewContext(code.slice(code.indexOf('  function chartSourceInfo('),code.indexOf('  function chartProvenance(')),ctx);
const e={ame:'AME2026',nubase:'NUBASE2026'},l=Array.from({length:20},(_,i)=>'label'+i);
const get=(m,s='frdm2012',ready=true)=>ctx.chartSourceInfo(m,s,e,'FRDM2012',ready,l);
test('theoretical selection does not relabel measured metadata',()=>{
 assert.equal(get('decay').color,'NUBASE2026 — label12');
 assert.equal(get('dme').color,'AME2026 — label12');
 assert.equal(get('me').color,'FRDM2012 — label17');
 assert.equal(get('me','ame').color,'AME2026 — label18');
});
test('drip source is independent of coloring; residual and missing model explicit',()=>{
 assert.equal(get('decay').drip,'FRDM2012');
 assert.equal(get('beta2','ame',false).drip,'AME2026');
 assert.match(get('beta2','ame',false).color,/FRDM2012.*label11/);
 assert.equal(get('dmod').color,'label16 · AME2026 · FRDM2012');
 assert.equal(get('dame95').color,'label14 · AME2026 − AME1995');
 assert.equal(get('me').coverage,'label4');
 assert.equal(get('me','ame').coverage,'label3');
});

test('evaluated foreground never substitutes a theoretical mass for an evaluated stencil',()=>{
 const source=code.slice(code.indexOf('  function chartMassSourceFor('),code.indexOf('  const theoryForeground='));
 const c={};vm.runInNewContext(source,c);
 assert.equal(c.chartMassSourceFor({mo:false},'frdm2012',true),'ame');
 assert.equal(c.chartMassSourceFor({mo:true},'frdm2012',true),'frdm2012');
 assert.equal(c.chartMassSourceFor({mo:false},'frdm2012',false),'frdm2012');
 assert.equal(c.chartMassSourceFor({mo:false},'ame',false),'ame');
 assert.equal(c.chartLayerAlpha(true,false,true,.3),1);
 assert.equal(c.chartLayerAlpha(true,true,true,.3),.3);
 assert.equal(c.chartLayerAlpha(false,true,true,.3),.18*.3);
 assert.equal(c.chartLayerAlpha(true,true,false,.3),1);
 assert.equal(c.chartLayerAlpha(true,true,true,.75),.75);
 assert.equal(c.chartLayerAlpha(true,false,true,.75),1);
 assert.equal(c.chartLayerAlpha(true,true,true,1),1);
 assert.ok(code.indexOf('const paintRows=')>=0&&code.indexOf('const paintRows=')<code.indexOf('drawGeometryOverlays(c, v, Wd, Hd, sc);'));
});
