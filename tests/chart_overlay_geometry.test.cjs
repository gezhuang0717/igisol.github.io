const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('static/js/nuclide-chart.js','utf8');
test('geometry overlays are painted after nuclear cells',()=>{
 const draw=code.slice(code.indexOf('  function draw(c ='),code.indexOf('  const DRIP ='));
 const paint=draw.indexOf('for (const r of paintRows)'),overlays=draw.indexOf('drawGeometryOverlays(c, v, Wd, Hd, sc)');
 assert.ok(paint>=0&&overlays>paint,'cell paint loop must exist before geometry overlays');
 const ctx={};vm.runInNewContext(code.slice(code.indexOf('  function geometrySegments('),code.indexOf('  function drawGeometryOverlays(')),ctx);
 const v={s:4,x:5,y:7},g=ctx.geometrySegments(v,100,80,[2],true,true);
 assert.equal(JSON.stringify(g.nz),JSON.stringify([[5,73],[101,-23]]));
 assert.equal(g.magic.length,4);assert.equal(JSON.stringify(ctx.geometrySegments(v,100,80,[2],false,false)),JSON.stringify({magic:[],nz:null}));
});
test('selecting a model refits the chart, preserves zoomed view and refreshes filtered colour coverage',()=>{
 const source=code.slice(code.indexOf('  function setSource('),code.indexOf('  // CSS-pixel coordinates;'));
 assert.match(source,/if\(chartFitted\)fit\(\);else draw\(\)/);
 assert.match(source,/updateChartCount\(\)/);
 assert.match(code,/function updateChartCount\(list=allRows\(\)\.filter\(pass\)\)/);
 assert.match(code,/colourCoverage\(list,chartCoverageClass/);
});

test('adaptive integer axes are aligned with visible cell coordinates',()=>{
 const ctx={};vm.runInNewContext(code.slice(code.indexOf('  function chartAxisTicks('),code.indexOf('  function drawChartAxes(')),ctx);
 const t=ctx.chartAxisTicks({s:4,x:-200,y:-80},400,300);
 assert.ok(t.n.length&&t.z.length);assert.ok([...t.n,...t.z].every(n=>Number.isInteger(n)&&n>=0));
 const z=ctx.chartAxisTicks({s:60,x:-3000,y:-3000},600,600);
 assert.equal(z.n[1]-z.n[0],1);
});


test('actual colour footer distinguishes imported values, log exclusions, missing data and isolated classes',()=>{
 const ST=require('../static/js/chart-stats.js');
 const rows=[[47,49,'Ag',-64000,0.2,0,-1],[47,50,'Ag',-65000,0,0,99],[47,51,'Ag',-66000,0.3,1,-2],[47,52,'Ag',-67000,null,0,-99],[47,49,'Ag',-64000,0.2,0,-1]];
 const key=(z,n)=>z*1000+n, map=new Map([[47049,2],[47050,0],[47051,-3]]);
 const el={textContent:'',dataset:{}}, USER={map,scale:'log',typed:{label:'Imported measurement'}};
 const modeMap={
  mine:{label:'My data',u:'log₁₀ (keV)',v:r=>{const x=map.get(key(r[0],r[1]));return USER.scale==='log'?(x>0?Math.log10(x):null):x;}},
  precb:{label:'Mass precision',u:'keV',precision:true},
  hl:{label:'Half-life',u:'log₁₀(s)',v:r=>r[6]===99||r[6]<=-98?null:r[6]}
 };
 let iso=null,filtered=false;
 const ctx={root:{querySelector:()=>el},document:{documentElement:{lang:'en'}},window:{ZGChartStats:ST},
  mode:'mine',MODES:modeMap,USER,key,T:{m_mine:'My data'},activeIso:()=>iso,classOf:r=>r[1],
  allRows:()=>rows,pass:r=>!filtered||r[1]===49,rngUnit:m=>m.u};
 const start=code.indexOf('  function chartCoverageClass('),end=code.indexOf('  const sourceLabelsByLang=',start);
 const ps=code.indexOf('  function precisionStatus('),pe=code.indexOf('\n  function',ps+12);
 assert.ok(start>=0&&end>start&&ps>=0&&pe>ps);
 vm.runInNewContext(code.slice(code.indexOf('  function unitCaption('),code.indexOf('  function conLegendHeader('))+'\n'+code.slice(ps,pe)+'\n'+code.slice(start,end),ctx);
 const counts=()=>['colourSelected','colourAvailable','colourSpecial','colourMissing'].map(k=>Number(el.dataset[k]));
 for(let i=0;i<3;i++){
  ctx.mode='mine';USER.scale='log';modeMap.mine.u='log₁₀ (keV)';iso=null;filtered=false;
  ctx.updateChartCount();assert.deepEqual(counts(),[4,1,2,1]);assert.match(el.textContent,/Imported measurement/);
  USER.scale='linear';modeMap.mine.u='keV';ctx.updateChartCount();assert.deepEqual(counts(),[4,3,0,1]);
  filtered=true;ctx.updateChartCount();assert.deepEqual(counts(),[1,1,0,0]);
  filtered=false;iso=new Set([51]);ctx.updateChartCount();assert.deepEqual(counts(),[1,1,0,0]);
  iso=null;ctx.mode='precb';ctx.updateChartCount();assert.deepEqual(counts(),[4,2,1,1]);
  ctx.mode='hl';ctx.updateChartCount();assert.deepEqual(counts(),[4,2,1,1]);
  for(const lang of ['en','zh','fi','de','ja','fr']){
   ctx.document.documentElement.lang=lang;ctx.updateChartCount();
   assert.deepEqual(counts(),[4,2,1,1]);assert.match(el.textContent,/Half-life/);
  }
  ctx.document.documentElement.lang='en';
 }
});

test('quantity labels retain one unit in legends and axes',()=>{
 const ctx={};vm.runInNewContext(code.slice(code.indexOf('  function unitCaption('),code.indexOf('  function conLegendHeader(')),ctx);
 for(const label of ['ME','ME (keV)','ME [keV]','ME keV','ME（keV）','ME (keV) (keV)']){
  assert.equal(ctx.unitCaption(label,'keV'),'ME (keV)');
  assert.equal(ctx.unitCaption(label,'keV',true),'ME [keV]');
 }
 assert.equal(ctx.unitCaption('BE/A','MeV/nucleon'),'BE/A (MeV/nucleon)');
});
