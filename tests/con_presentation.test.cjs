const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclide-chart.js'),'utf8');
const P=require('../static/js/ame-display-precision.js');
const C=require('../static/js/chart-classes.js');
const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'../static/data/nubase2026.json'),'utf8')).rows;
const states=new Map(JSON.parse(fs.readFileSync(path.join(__dirname,'../static/data/nuclear-states2026.json'),'utf8')).states.map(s=>[s.id,s]));
function slice(a,b){const x=src.indexOf(a),y=src.indexOf(b,x);assert.ok(x>=0&&y>x,a);return src.slice(x,y);}
const renderer=slice("  const conLegendModes=","  function draw(c = g");
const quantity=slice("  function sourceQuantityText(","  function selectedStateContext(");
const exportKey=slice("  function conExportKey(","  root.querySelector(\"[data-nc=png]\").onclick");
const build=new Function("document","localStorage","T","catalog","formatGlobalPair","unknown","root","window","g","exportColorKey","activeIso","MODES","USER","rngUnit",
"let selectedState=null,isoMark=true,mode='precb',classOn=true,classState={mode:'precb'};"+quantity+"\n"+renderer+"\n"+exportKey+"\nreturn {conBoxLayout,conHalfLife,conIsomerLines,paintConIsomers,paintConLegend,conSave,conLegendHeader,conExportKey,setup(v){conIsomerStyle=v.style||'both';conIsomerFields=v.fields||'both';conLegendMode=v.legend||'inside-row';conLegendPosition=v.position||{x:.55,y:.08};isoMark=v.on!==false;},rect(){return conLegendRect},words:conWords};");
function mock(){const calls=[],ctx={calls,measureText:s=>({actualBoundingBoxAscent:8,actualBoundingBoxDescent:2,width:String(s).length*6}),createLinearGradient:()=>({addColorStop(...a){calls.push(['stop',...a]);}})};
 for(const k of ['save','restore','beginPath','moveTo','lineTo','closePath','fill','rect','clip','strokeRect','fillRect','fillText'])ctx[k]=(...a)=>{assert.ok(a.every(v=>typeof v!=='number'||Number.isFinite(v)),k);calls.push([k,...a]);};
 return ctx;
}
function env(lang,notation,opts={}){
 const g=mock(),storage=new Map(),key={items:Array.from({length:11},(_,i)=>['#123456','class '+i,{classKey:String(i)}])};
 if(opts.bar)key.bar={stops:[[0,'#000000'],[1,'#ffffff']],low:'0',high:'10 keV'};
 const api=build({documentElement:{lang}},{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},{stable:'stable'},{states},(v,u)=>P.formatDisplayPair(v,u,{show:true,notation}),"?",{querySelector:()=>({checked:opts.include!==false})},{ZGChartExport:{}},g,()=>key,()=>null,{precb:{label:'Mass precision',u:'keV'}},{},()=>'keV');
 return {api,g,storage,key};
}
test('exact default class scheme and boundary membership',()=>{
 assert.match(src,/let classOn = true, classN = 9, classMethod = "manual", classText = "0.1, 1, 2, 5, 10, 50, 100, 200", classScheme = "default"/);
 assert.equal(C.classIndex(.1,[.1,1,2,5,10,50,100,200]),0);
 assert.equal(C.classIndex(200.01,[.1,1,2,5,10,50,100,200]),8);
 assert.doesNotThrow(()=>new Function(src));
});
const sample=[1,2,3,4].map(n=>rows.find(r=>r[11].length===n)||rows.find(r=>r[11].length>=n));
for(const [pass,lang,notation] of [[1,'en','plusminus'],[2,'zh','parentheses'],[3,'fi','plusminus']]){
 test('pass '+pass+' actual catalogue state annotations and legend geometry',()=>{
  const {api,g,storage,key}=env(lang,notation);
  for(const r of sample){
   assert.ok(r[11].every(i=>states.has(i[7])));
   for(const fields of ['both','energy','life']){
    api.setup({fields});const box=api.conBoxLayout(r,160);
    assert.ok(box);assert.equal(box.rows.length,r[11].length);
    assert.ok(box.line>=8&&box.header>=14);
    assert.equal(api.conBoxLayout(r,25),null);
    if(fields==='both')assert.ok(box.rows[0][1].includes('T½'));
    g.calls.length=0;api.paintConIsomers(g,r,0,0,160,1);
    assert.ok(g.calls.some(a=>a[0]==='fillText'));
    assert.ok(box.rows.at(-1)[0].startsWith(r[11].at(-1)[0]+':'));
   }
   api.setup({on:false});assert.equal(api.conBoxLayout(r,160),null);
   g.calls.length=0;api.paintConIsomers(g,r,0,0,160,1);assert.equal(g.calls.length,0);
   api.setup({style:'triangle'});api.paintConIsomers(g,r,0,0,20,1);
   assert.ok(g.calls.some(a=>a[0]==='lineTo'));
  }
  for(const legend of ['inside-row','inside-column']){
   for(const [w,h] of [[1200,900],[390,300],[1024,768]]){
    api.setup({legend,position:{x:1,y:1}});
    api.paintConLegend(g,w,h,1);const b=api.rect();
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=w+1e-8&&b.y+b.h<=h+1e-8);
    assert.equal(b.hits.length,11);
    api.conSave();assert.equal(JSON.parse(storage.get('zg-con-presentation-v2')).legend,legend);
   }
  }
  api.setup({legend:'hidden'});api.paintConLegend(g,390,300,1);assert.equal(api.rect(),null);
  assert.equal(api.conHalfLife({half_life:{status:'stable'}}),'stable');
  assert.equal(api.conHalfLife(null),'?');
  assert.equal(api.conLegendHeader(),'Mass precision (keV)');
  const E={drawKey:(c,w,sc,k,on,paint,top)=>on?24*sc:0};
  api.setup({legend:'column'});assert.equal(api.conExportKey(E,g,400,1,key,true),11*24);
  api.setup({legend:'row'});assert.equal(api.conExportKey(E,g,400,1,key,true),24);
  assert.equal(api.conExportKey(E,g,400,1,key,false),0);
 });
}
test('six localized control sets, continuous gradient, export checkbox',()=>{
 for(const lang of ['en','zh','fi','de','ja','fr']){
  const {api,g}=env(lang,'plusminus',{bar:true,include:false});
  assert.equal(api.words.length,19);
  api.setup({legend:'inside-row'});api.paintConLegend(g,640,420,1);
  assert.equal(g.calls.filter(a=>a[0]==='stop').length,2);
  const external=mock();api.paintConLegend(external,1280,840,2);
  assert.equal(external.calls.length,0);
 }
});
