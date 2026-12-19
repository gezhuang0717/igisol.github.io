'use strict';
// Run next to nuclear_3d_chart_bridge.test.cjs. Exercise the actual Studio
// handoff and Chart parsers with a small DOM stand-in and no network.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const asset=name=>path.resolve(__dirname,'../static/js/'+name+'.js');
const W=require(asset('nuclear-studio-workspace')),UD=require(asset('chart-user-data')),TD=require(asset('chart-typed-data'));
const source=fs.readFileSync(asset('nuclear-3d-ui'),'utf8');
const label=source.match(/const stageLabel=(WL\(.*?\));/)[1];
const handoff=source.slice(source.indexOf(' function stageMassInputs(){'),source.indexOf(' const draftHeader='));
const stage=new Function('W','window','massText','chartField','stageButton','WL','api','stageNote',`
 const stageLabel=${label},stageReceipt={},stageOpt={},checkStage='ready',syncChartStage=()=>{},goTo=()=>{};
 let stagedCopy=null,stageRaw=null;
 ${handoff}
 stageMassInputs();return stagedCopy;
`);
const draft='Z,N,A,state,quantity,value,sigma,unit,input_kind,reference\n'+
 '50,82,132,g,me,-76.55,0.001,MeV,reported,"A, B"\n'+
 '50,66,116,g,me,-92000,,keV,hypothetical,unknown\n'+
 '50,68,118,g,atomic,117.9,0,u,hypothetical,zero\n';
const resolve=(z,n)=>(z+n)+'Sn';
const api={localMassReference:()=>({resolve})};
function run(raw,lang=0,disabled=false){
 const chartField=new EventTarget(),stageNote={};
 let count=0;chartField.addEventListener('input',()=>count++);
 const staged=stage(W,{ZGChartUserData:UD,ZGChartTypedData:TD},{value:raw},chartField,{disabled},(...a)=>a[lang],api,stageNote);
 return {staged,count,note:stageNote.textContent};
}
for(const [i,lang] of ['en','zh','fi','de','ja','fr'].entries()){
 test('Studio ME gives a protected chart scenario in '+lang,()=>{
  const {staged,count}=run(draft,i);assert.equal(count,1);
  const parsed=UD.parse(staged),opt=UD.infer(parsed),typed=TD.adapt(parsed,{...opt,quantity:'custom',customUnit:opt.unit,state:'g'});
  assert.equal(typed.massAdoptable,false);assert.equal(opt.unit,'keV');
  assert.deepEqual(typed.rows.map(r=>r.sigma),[1,null,0]);assert.equal(typed.rows[0].value,-76550);
  assert.equal(typed.rows[2].value,W.massInputs(draft,resolve)[2].me);
  assert.equal(parsed.rows[0].raw.reference,'A, B');
  assert.deepEqual(typed.rows.map(r=>r.hypothetical),[false,true,true]);
  const reassigned=TD.adapt(parsed,{...opt,quantity:'me',state:'g'});
  assert.equal(reassigned.massAdoptable,false);assert.throws(()=>TD.massRows(reassigned));
  const result=W.chartInputDataset({parsed,typed});
  assert.equal(result.rows[0].values['mine:0'].s,1);
  assert.equal(result.rows[1].values['mine:0'].s,null);
  assert.equal(result.rows[2].values['mine:0'].s,0);
  assert.equal(result.rows[0].reference,'A, B');
  assert.ok(result.rows.every(r=>r.scenarioId==='studio-me'&&r.state==='g'));
 });
}
test('An entirely unknown σ column stays missing',()=>{
 const {staged}=run(draft.replace('0.001,MeV',',MeV').replace('0,u',',u'));
 const parsed=UD.parse(staged),opt=UD.infer(parsed),typed=TD.adapt(parsed,{...opt,quantity:'custom',customUnit:'keV'});
 assert.equal(opt.sigmaColumn,'');
 assert.ok(typed.rows.every(r=>r.sigma===null));
});
test('Invalid, duplicate, non-ground or disabled requests never write the chart',()=>{
 for(const raw of [draft.replace('0.001','-1'),draft.replace('g,me','m,me'),draft+'50,82,132,g,me,1,1,keV,hypothetical,duplicate\n']){
  const {staged,count,note}=run(raw);assert.equal(staged,null);assert.equal(count,0);assert.ok(note);
 }
 assert.equal(run(draft,0,true).count,0);
});
