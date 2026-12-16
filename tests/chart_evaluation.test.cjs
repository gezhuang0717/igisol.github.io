'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const P=require('../static/js/physics.js');
const S=require('../static/js/mass-surface.js');
const E=require('../static/js/ame-evaluated.js');
const source=fs.readFileSync('static/js/nuclide-chart.js','utf8');
const read=name=>JSON.parse(fs.readFileSync('static/data/'+name,'utf8'));
const years=['2020','2026'];
const editions=Object.fromEntries(years.map(year=>{
  const states=read('nuclear-states'+(year==='2026'?'2026':'')+'.json'),
    masses=read('ame'+year+'.json'),chart=read('nubase'+year+'.json'),
    reactions=read('ame'+year+'-reactions.json');
  return [year,{year,ame:'AME'+year,nubase:'NUBASE'+year,states,masses,chart,reactions,
    catalogue:P.catalogue(states,masses),adapter:E.fromData(reactions)}];
}));
function helpers(){
  const begin=source.indexOf('  function lookupDisplayState('),end=source.indexOf('  function cardLabels(',begin),context={};
  assert.ok(begin>0&&end>begin);vm.runInNewContext(source.slice(begin,end),context);return context;
}
test('both published chart releases match every catalogue identity, value and uncertainty',()=>{
  const h=helpers();
  for(const d of Object.values(editions)){
    h.validateChartPair(d.chart,d.catalogue,d,{data:d.reactions,adapter:d.adapter});
  }
});
test('mislabeled chart values and mismatched reaction sources fail closed',()=>{
  const h=helpers(),old=editions['2020'],now=editions['2026'];
  assert.throws(()=>h.validateChartPair(old.chart,now.catalogue,now,null),/does not match/);
  const corrupt=structuredClone(now.chart);corrupt.rows.find(r=>r[0]===55&&r[1]===78)[3]+=.1;
  assert.throws(()=>h.validateChartPair(corrupt,now.catalogue,now,null),/differs/);
  const sigma=structuredClone(now.chart);sigma.rows.find(r=>r[0]===55&&r[1]===78)[4]=null;
  assert.throws(()=>h.validateChartPair(sigma,now.catalogue,now,null),/differs/);
  const duplicate=structuredClone(now.chart);duplicate.rows.push(duplicate.rows[0]);
  assert.throws(()=>h.validateChartPair(duplicate,now.catalogue,now,null),/mismatched/);
  assert.throws(()=>h.validateChartPair(now.chart,now.catalogue,now,{data:old.reactions,adapter:old.adapter}),/different sources/);
});
test('display search permits neutrons and states that cannot be used as numerical ions',()=>{
  const h=helpers(),cat=editions['2026'].catalogue;
  for(const text of ['133Xe[m]','133mXe','133Xem','133Xe*'])assert.equal(h.lookupDisplayState(cat,text).id,'54-79-1');
  assert.equal(h.lookupDisplayState(cat,'Cs-133').id,'55-78-0');
  assert.equal(h.lookupDisplayState(cat,'1n').id,'0-1-0');
  const unknown=h.lookupDisplayState(cat,'84Ga[m]');
  assert.equal(unknown.id,'31-53-1');assert.equal(unknown.excitation.value,null);
  assert.throws(()=>cat.resolve('84Ga[m]'),/Unknown|unavailable/);
  assert.equal(h.lookupDisplayState(cat,'999Xe'),null);
});
test('evaluated reaction metadata is required, coherent, and survives inverse channels',()=>{
  const now=editions['2026'];
  assert.equal(now.adapter.edition,'AME2026');
  assert.equal(now.adapter.get(63,92,'qbm').evaluation_edition,'AME2026');
  assert.equal(now.adapter.get(63,92,'qbm').source_file,'mass_1.mas26');
  assert.equal(now.adapter.get(64,91,'qec').value,-251.2332);
  assert.equal(now.adapter.get(64,91,'qec').uncertainty,.7933);
  assert.equal(now.adapter.get(64,91,'qec').evaluation_edition,'AME2026');
  assert.throws(()=>E.fromData({...now.reactions,metadata:{}}),/edition metadata/);
  assert.throws(()=>E.fromData({...now.reactions,schema:'zg-ame2020-reactions-v1'}),/disagree/);
  assert.throws(()=>E.apply(P.primitive('AME2020:63092',0,1),now.adapter.get(63,92,'qbm')),/editions disagree/);
  const missing=E.apply(null,{value:3,uncertainty:null,evaluation_edition:'AME2026'});
  assert.equal(missing.e,null);assert.equal(missing.source,'AME2026 published table');
});
test('2026 CSV contains the new 155Eu evaluated value, evaluated error and edition provenance',()=>{
  const d=editions['2026'],map=new Map(d.chart.rows.map(r=>[r[0]*1000+r[1],r]));
  const get=(z,n)=>{const r=map.get(z*1000+n);return r?P.primitive('AME2026:'+(z*1000+n),r[3],r[4],!!r[5],!!r[13]):null;};
  const surface=S.create(()=>get,{MEn:get(0,1),MEH:get(1,0),MEa:get(2,2)},()=>null,d.adapter.get);
  const row=map.get(63092),button={},saved=[];
  const context={EDITION:d,window:{ZGMassSurface:S},src:'ame',MOD:{},key:(z,n)=>z*1000+n,
    derived:r=>surface.derive(r[0],r[1]),allRows:()=>[row],pass:()=>true,filt:'all',
    root:{querySelector:()=>button},X:{csv:(...args)=>saved.push(args)}};
  const start=source.indexOf('  const csvRow ='),end=source.indexOf('  root.querySelector("[name=nc-line-width]")',start),
    click=source.split('\n').find(line=>line.includes('root.querySelector("[data-nc=csv]").onclick'));
  const layerStart=source.indexOf('  function chartMassSourceFor('),layerEnd=source.indexOf('  const D =',layerStart);
 assert.ok(layerStart>=0&&layerEnd>layerStart,'actual chart layer helpers must be present');
 context.nzGate=require('../static/js/chain-plot.js').coordinateGate(false);context.USER={selectedByCoordinate:new Map(),byCoordinate:new Map(),typed:null};
 context.mode='me';
 const foregroundControl={checked:false},opacityControl={value:'0.30'};
 const exportButton=context.root.querySelector('[data-nc=csv]');
 context.root.querySelector=selector=>selector==='[name=nc-ame-foreground]'?foregroundControl:selector==='[name=nc-theory-opacity]'?opacityControl:selector==='[data-nc=csv]'?exportButton:null;
 vm.runInNewContext(source.slice(layerStart,layerEnd)+'\n'+source.slice(start,end)+'\n'+source.slice(source.indexOf('  const importedExportHead='),source.indexOf('  root.querySelector("[data-nc=csv]").onclick'))+'\n'+click,context);button.onclick();
  const [header,rows,filename]=saved[0],value=key=>rows[0][header.indexOf(key)];
  assert.equal(rows[0].length,header.length);assert.equal(new Set(header).size,header.length);
  assert.equal(Number(value('Qbeta-_MeV')),.2512332);assert.ok(Math.abs(Number(value('dQbeta-_MeV'))-.0007933)<1e-15);
  assert.equal(value('Qbeta-_source'),'AME2026 published table');
  assert.equal(value('Qbeta-_uncertainty_basis'),'AME2026 evaluated table; mass correlations retained');
  assert.equal(value('mass_evaluation'),'AME2026');assert.equal(value('state_evaluation'),'NUBASE2026');

  assert.equal(value('chart_quantity'),'me');assert.equal(value('chart_mass_surface'),'AME2026');
  assert.equal(value('chart_layer'),'catalogue');assert.equal(value('chart_theory_opacity'),1);
  assert.equal(value('state_id'),'63-92-0');assert.equal(value('state_label'),'g');
  assert.equal(filename,'ame2026-nubase2026');assert.ok(!JSON.stringify(rows).includes('AME2020'));
});
test('every 2026 compact isomer retains exact excitation tokens and independent flags',()=>{
  const begin=source.indexOf('  function sourceQuantityText('),end=source.indexOf('  function selectedStateContext(',begin),context={};
  vm.runInNewContext(source.slice(begin,end),context);
  const d=editions['2026'],states=new Map(d.states.states.map(s=>[s.id,s]));let count=0;
  for(const row of d.chart.rows)for(const compact of row[11]){
    const state=states.get(compact[7]);assert.ok(state,compact[7]);
    const text=context.isomerExcitationText(compact,state);
    assert.equal(text,context.sourceQuantityText(state.excitation));
    if(state.excitation.value_extrapolated)assert.ok(text.includes('#'));
    if(state.excitation.raw_uncertainty)assert.ok(text.endsWith('± '+state.excitation.raw_uncertainty));
    count++;
  }
  assert.equal(count,d.states.counts.isomers);
});


test('bookmarks accept source state labels and numeric indices without requiring an ion mass',()=>{
  const h=helpers(),cat=editions['2026'].catalogue;
  for(const state of ['m','1'])assert.equal(h.lookupBookmark(cat,new URLSearchParams('nuclide=133Xe&state='+state)).id,'54-79-1');
  assert.equal(h.lookupBookmark(cat,new URLSearchParams('nuclide=133Xe&state=g')).id,'54-79-0');
  assert.equal(h.lookupBookmark(cat,new URLSearchParams('nuclide=84Ga&state=m')).id,'31-53-1');
  assert.equal(h.lookupBookmark(cat,new URLSearchParams('nuclide=1n')).id,'0-1-0');
  assert.equal(h.lookupBookmark(cat,new URLSearchParams('nuclide=133Xe&state=bad')),null);
  assert.equal(h.lookupBookmark(cat,new URLSearchParams('nuclide=133Xe&state=99')),null);
});
