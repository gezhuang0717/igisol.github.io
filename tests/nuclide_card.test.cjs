const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const FS=require('../static/js/figure-style.js');
const source=fs.readFileSync('static/js/nuclide-chart.js','utf8');
const catalogue=JSON.parse(fs.readFileSync('static/data/nuclear-states.json'));
const chart=JSON.parse(fs.readFileSync('static/data/nubase2020.json'));
const states=new Map(catalogue.states.map(s=>[s.id,s]));
function helpers(extra={}){
 const context={evaluationYear:'2020',EDITION:{ame:'AME2020',nubase:'NUBASE2020'},escape:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),...extra};
 const defs=source.slice(source.indexOf('  const reactionDefinitions='),source.indexOf('  const MODES ='));
 const start=source.indexOf('  /* ---------- source/state presentation'),end=source.indexOf('  /* ---------- formatting:',start);
 assert.ok(start>0&&end>start);
 vm.createContext(context);vm.runInContext(defs+source.slice(start,end),context);return context;
}
test('all six localized nuclide cards switch 2020/2026 source labels without mixing evaluations',()=>{
 for(const edition of ['2020','2026'])for(const lang of ['en','zh','fi','de','ja','fr']){
   const h=helpers({evaluationYear:edition,EDITION:{ame:'AME'+edition,nubase:'NUBASE'+edition}});
   const labels=h.cardLabels(lang);
   if(lang==='fr')assert.equal(labels.selected,'État NUBASE'+edition+' sélectionné');
   for(const key of ['ame','selected','published','publishedNote','rounding']){
     assert.match(labels[key],new RegExp('(?:AME|NUBASE)'+edition),lang+' / '+key);
     assert.doesNotMatch(labels[key],new RegExp('(?:AME|NUBASE)'+(edition==='2020'?'2026':'2020')),
       lang+' / '+key);
   }
 }
});

test('edition changes keep nuclide identity without reusing an isomer ordinal',()=>{
 const sourceStart=source.indexOf('  function editionSwitchURL('),sourceEnd=source.indexOf('  let editionStateNotice=',sourceStart);
 assert.ok(sourceStart>=0&&sourceEnd>sourceStart);
 const h={URL};
 vm.runInNewContext(source.slice(sourceStart,sourceEnd),h);
 const legacy='https://example.test/CoN_PT/?evaluation=2020&nuclide=95Pd&state=1&mode=me#con';
 const next=h.editionSwitchURL(legacy,'2026');
 assert.equal(next.href,'https://example.test/CoN_PT/?nuclide=95Pd&state=reselect&mode=me#con');
 const visible='https://example.test/CoN_PT/?nuclide=58Sc&state=3';
 const fromVisible=h.editionSwitchURL(next.href,'2020',visible);
 assert.equal(fromVisible.searchParams.get('nuclide'),'58Sc');
 assert.equal(fromVisible.searchParams.get('state'),'reselect');
 assert.equal(fromVisible.searchParams.get('evaluation'),'2020');
 assert.equal(h.editionSwitchURL(legacy,'2026','?nuclide=95Pd&state=0').searchParams.get('state'),'0');
 assert.equal(h.editionSwitchURL('https://example.test/?state=1','2020').searchParams.has('state'),false);
});
test('AME mass display retains source precision and independent value/uncertainty flags',()=>{
 const h=helpers();
 assert.equal(h.referenceMassText({v:-91525.979,e:.096,est:false,sigmaEst:false}),'-91525.979 ± 0.096');
 assert.equal(h.referenceMassText({v:28667,e:2000,est:true,sigmaEst:true}),'28667# ± 2000#');
 assert.equal(h.referenceMassText({v:12,e:.2,est:false,sigmaEst:true}),'12 ± 0.2#');
 assert.equal(h.referenceMassText({v:12,e:null},'unknown'),'12 ± unknown');
 assert.equal(h.referenceMassText(null),'—');
});
test('NUBASE raw state mass and excitation are not replaced by AME ground-state precision',()=>{
 const h=helpers(),s=states.get('50-66-1');
 assert.equal(h.sourceQuantityText(s.mass_excess),'-89160.00 ± 0.10');
 assert.equal(h.sourceQuantityText(s.excitation),'2365.975 ± 0.021');
 assert.equal(h.sourceQuantityText({raw:'<12',raw_uncertainty:'',value:12,uncertainty:null,qualifier:'<'}),'<12');
 assert.equal(h.sourceQuantityText({raw:'stbl',value:null,uncertainty:null}),'stbl');
 assert.equal(h.sourceQuantityText({value:0,uncertainty:0}),'0 ± 0');
 assert.equal(h.sourceQuantityText({value:null,uncertainty:null}),'—');
});
test('derived energy formatting keeps value and uncertainty # markers independent',()=>{
 const h=helpers({unknown:'unknown'}),start=source.indexOf('  function fmtU('),end=source.indexOf('  const DM =',start);
 vm.runInContext(source.slice(start,end)+'\nthis.formatEnergy=fv;',h);
 assert.equal(h.formatEnergy({v:2,e:.1,est:false,sigmaEst:true}),'0.00200 ± 0.00010# MeV');
 assert.equal(h.formatEnergy({v:2,e:.1,est:true,sigmaEst:false}),'0.00200# ± 0.00010 MeV');
 assert.equal(h.formatEnergy({v:2,e:null,est:true,sigmaEst:false}),'0.002# MeV (unknown)');
});
test('every compact isomer preserves the source excitation and uncertainty, including all 256 # entries',()=>{
 const h=helpers();let extrapolated=0,total=0;
 for(const row of chart.rows)for(const iso of row[11]){
  const state=states.get(iso[7]);assert.ok(state,iso[7]);
  const displayed=h.isomerExcitationText(iso,state);
  assert.equal(displayed,h.sourceQuantityText(state.excitation),iso[7]);
  if(state.excitation.value_extrapolated){extrapolated++;assert.ok(displayed.includes('#'),iso[7]);}
  if(state.excitation.raw_uncertainty)assert.ok(displayed.endsWith('± '+state.excitation.raw_uncertainty),iso[7]);
  total++;
 }
 assert.equal(extrapolated,256);assert.ok(total>1000);
 assert.equal(h.isomerExcitationText(['m',4500,'','',200,1,1]),'4500# ± 200#');
});
test('published reaction rendering preserves evaluated σ, units and missing values without public hashes',()=>{
 const h=helpers(),data={quantities:['qbm','BEA','q2bm'],metadata:{quantity_units:{BEA:'keV/nucleon'},sources:[{table:'mass',url:'https://www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt'}]},records:{'63,92':{element:'Eu',values:{qbm:{value:251.9612,uncertainty:.8682,raw:'251.9612',raw_uncertainty:'0.8682'},BEA:{value:8200,uncertainty:.01,raw:'8200',raw_uncertainty:'0.01'},q2bm:{value:null,uncertainty:null,raw:'*'}}}}};
 const text=h.publishedReferenceHTML(data,63,92,h.cardLabels('en'));
 assert.match(text,/251\.9612 ± 0\.8682 keV/);assert.match(text,/8200 ± 0\.01 keV\/nucleon/);
 assert.match(text,/Q\(2β⁻\)<\/th><td>— keV/);assert.match(text,/155 Eu \[g\]/);
 assert.doesNotMatch(text,/SHA|sha256|null|NaN/);assert.match(text,/mass correlations/);
 assert.match(h.publishedReferenceHTML(null,63,92,h.cardLabels('zh')),/未能载入/);
});
test('chart CSV exports the published 155Eu Qβ uncertainty and every newly available reaction column',()=>{
 const P=require('../static/js/physics.js'),S=require('../static/js/mass-surface.js'),E=require('../static/js/ame-evaluated.js');
 const table=JSON.parse(fs.readFileSync('static/data/ame2020-reactions.json')),evaluated=E.fromData(table);
 const masses=new Map(chart.rows.map(r=>[r[0]*1000+r[1],r]));
 const get=(z,n)=>{const r=masses.get(z*1000+n);return r?P.primitive('AME2020:'+(z*1000+n),r[3],r[4],!!r[5],!!r[13]):null;};
 const surface=S.create(()=>get,{MEn:get(0,1),MEH:get(1,0),MEa:get(2,2)},()=>null,(z,n,q)=>evaluated.get(z,n,q));
 const eu=masses.get(63092),button={},saved=[];
 const context={evaluationYear:'2020',EDITION:{ame:'AME2020',nubase:'NUBASE2020'},window:{ZGMassSurface:S},src:'ame',MOD:{},key:(z,n)=>z*1000+n,derived:r=>surface.derive(r[0],r[1]),allRows:()=>[eu],pass:()=>true,filt:'all',root:{querySelector:()=>button},X:{csv:(...args)=>saved.push(args)}};
 const start=source.indexOf('  const csvRow ='),end=source.indexOf('  root.querySelector("[name=nc-line-width]")',start);
 const line=source.split('\n').find(x=>x.includes('root.querySelector("[data-nc=csv]").onclick'));
 const layerStart=source.indexOf('  function chartMassSourceFor('),layerEnd=source.indexOf('  const D =',layerStart);
 assert.ok(layerStart>=0&&layerEnd>layerStart,'actual chart layer helpers must be present');
 context.nzGate=require('../static/js/chain-plot.js').coordinateGate(false);context.USER={selectedByCoordinate:new Map(),byCoordinate:new Map(),typed:null};
 context.mode='me';
 const foregroundControl={checked:false},opacityControl={value:'0.30'};
 const exportButton=context.root.querySelector('[data-nc=csv]');
 context.root.querySelector=selector=>selector==='[name=nc-ame-foreground]'?foregroundControl:selector==='[name=nc-theory-opacity]'?opacityControl:selector==='[data-nc=csv]'?exportButton:null;
 vm.runInNewContext(source.slice(layerStart,layerEnd)+'\n'+source.slice(start,end)+'\n'+source.slice(source.indexOf('  const importedExportHead='),source.indexOf('  root.querySelector("[data-nc=csv]").onclick'))+'\n'+line,context);button.onclick();
 const [header,rows]=saved[0];assert.equal(rows.length,1);assert.equal(rows[0].length,header.length);
 assert.equal(Number(rows[0][header.indexOf('Qbeta-_MeV')]),.2519612);
 assert.equal(Number(rows[0][header.indexOf('dQbeta-_MeV')]),.0008682);
 assert.equal(rows[0][header.indexOf('Qbeta-_source')],'AME2020 published table');
 assert.equal(rows[0][header.indexOf('Qbeta-_uncertainty_basis')],'AME2020 evaluated table; mass correlations retained');
 assert.match(rows[0][header.indexOf('D3n_uncertainty_basis')],/^diagonal primitive covariance/);
 assert.equal(rows[0][header.indexOf('D3n_source')],'AME2020 marginal masses; recalculated');
 assert.ok(header.includes('BE/A_MeV_per_nucleon')&&header.includes('dBE/A_MeV_per_nucleon'));
 assert.ok(!header.includes('BE/A_MeV'));
 for(const q of S.quantities.filter(q=>q.startsWith('q')&&!['qbm','qec','qa'].includes(q)))for(const suffix of ['_MeV','_flag','_value_extrapolated','_uncertainty_extrapolated','_uncertainty_basis','_source'])assert.ok(header.includes(q+suffix),q+suffix);
});
test('actual chart CSV keeps asymmetric # flags, absent quantities and tabulated versus recalculated basis',()=>{
 const S=require('../static/js/mass-surface.js'),row=[50,66,'Sn',0,0,0,0,'','','','',[]],button={},saved=[];
 const d={me:{v:-91525.979,e:.096,est:false,sigmaEst:true,source:'AME2020 published table',uncertainty_model:'AME2020 evaluated table; mass correlations retained'},
  BEA:{v:8523.1166,e:.0009,est:true,sigmaEst:false,source:'AME2020 published table',uncertainty_model:'AME2020 evaluated table; mass correlations retained'},
  d3n:{v:100,e:2,est:false,sigmaEst:true,uncertainty_model:'diagonal primitive covariance; repeated inputs combined'}};
 const context={evaluationYear:'2020',EDITION:{ame:'AME2020',nubase:'NUBASE2020'},window:{ZGMassSurface:S},src:'ame',MOD:{},key:(z,n)=>z*1000+n,derived:()=>d,allRows:()=>[row],pass:()=>true,filt:'all',root:{querySelector:()=>button},X:{csv:(...args)=>saved.push(args)}};
 const start=source.indexOf('  const csvRow ='),end=source.indexOf('  root.querySelector("[name=nc-line-width]")',start);
 const line=source.split('\n').find(x=>x.includes('root.querySelector("[data-nc=csv]").onclick'));
 const layerStart=source.indexOf('  function chartMassSourceFor('),layerEnd=source.indexOf('  const D =',layerStart);
 assert.ok(layerStart>=0&&layerEnd>layerStart,'actual chart layer helpers must be present');
 context.nzGate=require('../static/js/chain-plot.js').coordinateGate(false);context.USER={selectedByCoordinate:new Map(),byCoordinate:new Map(),typed:null};
 context.mode='me';
 const foregroundControl={checked:false},opacityControl={value:'0.30'};
 const exportButton=context.root.querySelector('[data-nc=csv]');
 context.root.querySelector=selector=>selector==='[name=nc-ame-foreground]'?foregroundControl:selector==='[name=nc-theory-opacity]'?opacityControl:selector==='[data-nc=csv]'?exportButton:null;
 vm.runInNewContext(source.slice(layerStart,layerEnd)+'\n'+source.slice(start,end)+'\n'+source.slice(source.indexOf('  const importedExportHead='),source.indexOf('  root.querySelector("[data-nc=csv]").onclick'))+'\n'+line,context);button.onclick();
 const [header,rows]=saved[0],get=k=>rows[0][header.indexOf(k)];
 assert.equal(rows[0].length,header.length);assert.equal(new Set(header).size,header.length);
 assert.equal(get('ME_flag'),'');assert.equal(get('ME_value_extrapolated'),false);assert.equal(get('ME_uncertainty_extrapolated'),true);
 assert.equal(get('BE/A_flag'),'#');assert.equal(get('BE/A_value_extrapolated'),true);assert.equal(get('BE/A_uncertainty_extrapolated'),false);
 assert.equal(get('BE/A_MeV_per_nucleon'),'8.5231166');
 assert.equal(get('D3n_flag'),'');assert.equal(get('D3n_uncertainty_extrapolated'),true);
 assert.match(get('D3n_uncertainty_basis'),/^diagonal/);assert.equal(get('D3n_source'),'AME2020 marginal masses; recalculated');
 for(const suffix of ['_MeV','_flag','_value_extrapolated','_uncertainty_extrapolated','_uncertainty_basis','_source'])assert.equal(get('Sn'+suffix),'');
});
test('chain CSV keeps evaluated and independent uncertainty provenance distinct',()=>{
 const button={},saved=[],base={r:[63,92,'Eu'],g:63,x:92,y:.2519612,e:.0008682,est:false,series:'ame',source:'AME2020',valueObj:{uncertainty_model:'AME2020 evaluated table; mass correlations retained',source:'AME2020 published table',sigmaEst:true}};
 const style=FS.normalize();
 const context={evaluationYear:'2020',EDITION:{ame:'AME2020',nubase:'NUBASE2020'},root:{querySelector:()=>button},plotDomain:{x0:90,x1:94,y0:0,y1:1},plotPts:[base],modPts:[],residualPts:[],PQ:{qbm:['Q(β⁻)',null,'MeV']},pq:{value:'qbm'},pchain:{value:'Z'},MOD:{},seriesMeta:()=>({shape:'circle'}),MM:{provenance:()=>[]},inputTable:null,measured:{hash:()=>''},residualDomain:null,pointColor:()=>'blue',chainInput:()=>({checked:false}),X:{csv:(...args)=>saved.push(args)},FS,chainStyle:()=>style,chainFigureStyle:{valid:()=>true}};
 const start=source.indexOf('  root.querySelector("[data-nc=pcsv]").onclick'),end=source.indexOf('  /* ---------- events',start);
 vm.runInNewContext(source.slice(start,end),context);button.onclick();
 let [header,rows]=saved[0];assert.equal(rows[0][header.indexOf('uncertainty_basis')],base.valueObj.uncertainty_model);
 assert.equal(rows[0][header.indexOf('uncertainty')],.0008682);
 assert.equal(rows[0].length,header.length);assert.equal(rows[0][header.indexOf('source')],'AME2020 published table');
 assert.deepEqual(JSON.parse(rows[0][header.indexOf('figure_style_json')]),style);assert.equal(saved[0][2],'chain-qbm');
 assert.equal(rows[0][header.indexOf('flag')],'');assert.equal(rows[0][header.indexOf('value_extrapolated')],false);assert.equal(rows[0][header.indexOf('uncertainty_extrapolated')],true);
 base.est=true;base.valueObj={uncertainty_model:'diagonal primitive covariance; repeated inputs combined',sigmaEst:false};button.onclick();
 [header,rows]=saved[1];assert.match(rows[0][header.indexOf('uncertainty_basis')],/^diagonal primitive covariance/);
 assert.equal(rows[0][header.indexOf('flag')],'#');assert.equal(rows[0][header.indexOf('value_extrapolated')],true);assert.equal(rows[0][header.indexOf('uncertainty_extrapolated')],false);
});
function domHarness(language,selected='50-66-1'){
 const empty=()=>({value:'',textContent:'',innerHTML:'',dataset:{},setAttribute(){},appendChild(){},focus(){}});
 const info=empty(),note=empty(),box=empty(),select=empty(),input=empty();
 info.appendChild=node=>{info.stateBookmark=node;};select.value='isomer';let buttons=[];
 Object.defineProperty(box,'innerHTML',{get:()=>box.html||'',set:html=>{box.html=html;buttons=[...html.matchAll(/data-state="([^"]+)"/g)].map(m=>({...empty(),dataset:{state:m[1]}}));}});
 box.querySelectorAll=()=>buttons;
 const slots={'select':select,'input':input,'.nc-state-data':info,'.nc-state-buttons':box,'.nc-state-status':empty(),'.nc-state-reset':empty()};
 const panel={...empty(),querySelector:q=>slots[q],querySelectorAll:()=>buttons};
 const card={...empty(),querySelector:q=>q==='.nc-ground-context'?note:empty(),querySelectorAll:()=>[],appendChild:p=>{card.panel=p;},insertAdjacentHTML(position,html){assert.equal(position.toLowerCase(),'beforeend');this.innerHTML+=html;}};
 const group=catalogue.states.filter(s=>s.Z===50&&s.A===116),window={ZGChartUserData:require('../static/js/chart-user-data.js'),ZGChartTypedData:require('../static/js/chart-typed-data.js')};window.parent=window;
 const T=new Proxy({state_kinds:{ground:'ground',isomer:'isomer'},state_bases:{},state_unknown:'?'},{get:(o,k)=>o[k]??String(k)});
 const ground={me:{v:-91525.979,e:.096},BEA:{v:8523.116587586206,e:.0008646403}};
 // This harness tests exact state rendering, not the native dialog DOM.
 const h=helpers({card,cardExpansion:null,editionStateNotice:null,T,unknown:'?',catalog:{groups:new Map([['sn116',group]]),states},selectedState:selected,evaluatedData:null,evaluatedWarning:false,
  src:'ame',MOD:{},EL:[],key:(z,n)=>z*1000+n,USER:{byCoordinate:new Map(),words:[],typed:null},derived:()=>ground,derivedZN:()=>ground,sup:n=>String(n),facts:()=>[],decayText:()=>'',measured:null,
  fv:(v,d=3,f=1000,u=' MeV')=>v?v.v/f+u:'—',channelItems:()=>'',document:{createElement:tag=>tag==='div'?panel:empty()},window,
  location:{href:'https://example.test/lab/?nuclide=116Sn'},URL,history:{pushState(){}}});
 h.cardT=h.cardLabels(language);
 const start=source.indexOf('  function showCard(r)'),end=source.indexOf('  /* ---------- chain plot',start);
 const formatter=source.slice(source.indexOf('  function importedText('),source.indexOf('  function cellProperty('));assert.ok(formatter.includes('formatMeasurement'));
 vm.runInContext(formatter+'\n'+source.slice(start,end),h);
 return {h,card,info,note,buttons:()=>buttons};
}
for(const language of ['en','zh'])test(language+': selecting an isomer labels the main card ground-state and changes only the separate NUBASE panel',()=>{
 const t=domHarness(language),row=chart.rows.find(r=>r[0]===50&&r[1]===66);
 t.h.showCard(row);
 assert.ok(t.card.innerHTML.includes(t.h.cardT.ground));assert.ok(t.card.innerHTML.includes(t.h.cardT.ame));
 assert.match(t.card.innerHTML,/-91525\.979 ± 0\.096 keV/);assert.match(t.card.innerHTML,/MeV\/nucleon/);
 assert.match(t.info.innerHTML,/-89160\.00 ± 0\.10/);assert.match(t.info.innerHTML,/2365\.975 ± 0\.021/);
 assert.match(t.note.textContent,/116Sn \[m\]/);
 assert.equal(t.info.stateBookmark.dataset.ncStateBookmark,'true');
 const stateLink=()=>[...new URL(t.info.stateBookmark.href).searchParams.entries()];
 assert.deepEqual(stateLink(),[['nuclide','116Sn'],['state','1']]);
 assert.match(t.info.innerHTML,/ENSDF:/);assert.match(t.info.innerHTML,/https:\/\/www\.nndc\.bnl\.gov\/nsr\//);
 t.buttons().find(b=>b.dataset.state==='50-66-0').onclick();
 assert.match(t.info.innerHTML,/-91525\.98 ± 0\.10/);assert.match(t.note.textContent,/116Sn \[g\]/);
 assert.deepEqual(stateLink(),[['nuclide','116Sn'],['state','0']]);
 assert.match(t.card.innerHTML,/-91525\.979 ± 0\.096 keV/);
 t.buttons().find(b=>b.dataset.state==='50-66-2').onclick();
 assert.match(t.info.innerHTML,/-87978\.82 ± 0\.20/);assert.match(t.note.textContent,/116Sn \[n\]/);
 assert.deepEqual(stateLink(),[['nuclide','116Sn'],['state','2']]);
});

test('reviewed reference overlay is state- and edition-specific; influence is not fabricated',()=>{
 const data=JSON.parse(fs.readFileSync('static/data/nuclear-references2026-reviewed.json'));
 const cat26=JSON.parse(fs.readFileSync('static/data/nuclear-states2026.json'));
 const ids=new Map(cat26.states.map(s=>[s.id,s]));
 for(const [id,r] of Object.entries(data.states)){
   assert.ok(ids.has(id),id);
   for(const x of [...r.field_refs,...r.comment_refs])assert.ok(data.bibliography[x.key],x.key);
 }
 const start=source.indexOf('  function referencePanelLabels('),end=source.indexOf('  function updateReviewedReferences(',start);
 assert.ok(start>0&&end>start);
 for(const edition of ['2020','2026']){
   const h=helpers({evaluationYear:edition});
   vm.runInContext(source.slice(start,end),h);
   const gs=h.reviewedReferenceHTML(data,ids.get('43-59-0'),'en');
   const ms=h.reviewedReferenceHTML(data,ids.get('43-59-1'),'en');
   if(edition==='2020'){assert.equal(gs,'');assert.equal(ms,'');continue;}
   assert.match(gs,/79\.8%/);assert.match(gs,/20\.2%/);
   assert.match(gs,/7180 ± 10/);assert.match(gs,/7188 ± 9/);
   assert.match(gs,/1982DE03,H/);assert.match(gs,/10\.1103\/PhysRevC\.25\.146/);
   assert.match(gs,/Low weight/);assert.match(gs,/Not reported/);
   assert.match(ms,/1970HU02,H/);assert.match(ms,/1969BL16,H/);
   assert.doesNotMatch(ms,/79\.8%|20\.2%/);
   assert.match(h.reviewedReferenceHTML(data,{id:'unknown'},'en'),/No reviewed entry/);
   for(const lang of ['en','zh','fi','de','ja','fr'])assert.ok(h.reviewedReferenceHTML(data,ids.get('43-59-0'),lang).includes('79.8%'));
 }
 const rows=data.mass_inputs['43-59-0'].measurements;
 assert.equal(rows[2].influence_percent,null);
 assert.equal(rows[0].reference,rows[1].reference);
 assert.equal(rows[0].influence_percent+rows[1].influence_percent,100);
});


test('imported ground and isomer records appear separately without replacing the AME ground mass',()=>{
 const t=domHarness('en'),row=chart.rows.find(r=>r[0]===50&&r[1]===66);
 t.h.USER.typed={label:'Independent test measurement',reference:'Synthetic regression fixture'};
 t.h.USER.byCoordinate.set(50066,[{state:'g',inputValue:-91500,inputSigma:0.2,inputUnit:'keV'},{state:'m',inputValue:-89100,inputSigma:0,inputUnit:'keV'},{state:'m2',inputValue:-88000,inputSigma:null,inputUnit:'keV'}]);
 t.h.showCard(row);
 assert.match(t.card.innerHTML,/-91525\.979 ± 0\.096 keV/);
 assert.match(t.card.innerHTML,/-91500\.0\(2\) keV/);
 assert.match(t.card.innerHTML,/-89100\(0\) keV/);
 assert.match(t.card.innerHTML,/-88000\(\?\) keV/);
 assert.match(t.card.innerHTML,/Imported records · 3/);
 assert.match(t.card.innerHTML,/m ☆/);
 assert.match(t.card.innerHTML,/m2 ☆/);
 t.h.USER.uncertaintyNotation='plusminus';t.h.showCard(row);
 assert.match(t.card.innerHTML,/-91500 ± 0\.2 keV/);assert.match(t.card.innerHTML,/-89100 ± 0 keV/);assert.match(t.card.innerHTML,/-88000 ± \? keV/);
 t.h.USER.showUncertainty=false;t.h.showCard(row);
 assert.match(t.card.innerHTML,/-91500 keV/);assert.match(t.card.innerHTML,/-89100 keV/);assert.match(t.card.innerHTML,/-88000 keV/);assert.match(t.card.innerHTML,/-91525\.979 ± 0\.096 keV/);
});

test('hypothetical popup labels are safe without a DOM language element and keep the evaluated baseline separate',()=>{
 const t=domHarness('en'),row=chart.rows.find(r=>r[0]===50&&r[1]===66);
 t.h.USER.typed={label:'Synthetic hypothetical fixture',reference:'Not a measurement'};
 t.h.USER.uncertaintyNotation='plusminus';
 t.h.USER.byCoordinate.set(50066,[{state:'g',inputValue:32100,inputSigma:32,inputUnit:'keV',hypothetical:true,evaluatedValueRaw:'32291#',evaluatedSigmaRaw:'557#'}]);
 t.h.showCard(row);
 assert.match(t.card.innerHTML,/32100 ± 32 keV · User-defined \(not measured\)/);
 assert.match(t.card.innerHTML,/32291# ± 557# keV/);
 assert.match(t.card.innerHTML,/-91525\.979 ± 0\.096 keV/);
 t.h.USER.showUncertainty=false;t.h.showCard(row);
 assert.match(t.card.innerHTML,/32100 keV · User-defined/);
 assert.match(t.card.innerHTML,/32291# keV/);
 assert.doesNotMatch(t.card.innerHTML,/32291# ± 557#/);
});
