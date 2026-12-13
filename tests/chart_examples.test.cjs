'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('../static/js/chart-user-data.js'),T=require('../static/js/chart-typed-data.js'),C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js');
const root=path.join(__dirname,'../static/data/examples/nudat3');
const options={quantity:'custom',unit:'custom',customUnit:'keV',valueColumn:'value',sigmaColumn:'sigma',label:'Example'};
test('quoted CSV, independent states, missing and zero sigma, exact names and duplicate diagnostics',()=>{
 const raw='Z,N,A,nuclide,state,value,sigma,unit,comment\n47,49,96,96Ag,g,-64656.69,0.95,keV,"comma, quoted"\n47,49,96,96mAg,m,-64541.7,1.5,keV,"line 1\nline 2"\n47,49,96,96mAg,m,-64500,2,keV,duplicate\n47,50,97,97Ag,g,0,,keV,missing\n47,51,98,98Ag,g,1,0,keV,zero';
 const p=U.parse(raw);assert.equal(p.rows.length,4);assert.equal(p.duplicates,1);assert.equal(p.errors.length,1);assert.deepEqual(U.stateChoices(p),['g','m']);
 assert.equal(p.rows[0].raw.comment,'comma, quoted');assert.equal(p.rows[1].raw.comment,'line 1\nline 2');
 const g=T.adapt(p,{...options,state:'g'}),m=T.adapt(p,{...options,state:'m'});assert.deepEqual(g.rows.map(x=>x.sigma),[.95,null,0]);assert.equal(m.rows.length,1);assert.equal(m.rows[0].inputValue,-64541.7);
 assert.equal(T.adapt(p,{...options,quantity:'me',unit:'keV'}).massAdoptable,false);
 assert.equal(T.adapt(p,{...options,quantity:'me',unit:'keV',state:'m'}).massAdoptable,false);
 assert.equal(T.adapt(p,{...options,quantity:'me',unit:'keV',state:'g'}).massAdoptable,true);
 assert.equal(U.isIsomerState('m'),true);assert.equal(U.isIsomerState('source_level_1'),false);
});
test('original NuDat single-column headers infer units without assigning mass semantics',()=>{
 const p=U.parse('z,n,firstTwoPlusEnergy(keV)\n20,28,3831.72');
 assert.equal(U.infer(p).unit,'keV');assert.equal(U.infer(p).scale,'log');
 assert.equal(U.infer(U.parse('z,n,FY235U\n47,67,0')).unit,'fraction per fission');
 assert.equal(U.infer(U.parse('z,n,bindingEnergyLDMFit(keV)\n20,28,1')).unit,'keV/nucleon');
});
test('all public example CSVs match catalogue and can be adapted state by state',()=>{
 const c=U.table(fs.readFileSync(path.join(root,'catalogue.csv'),'utf8'));
 assert.ok(c.rows.length>=47,'Retain all 46 historical examples plus the new literature table');
 const names=c.rows.map(r=>r[c.header.indexOf('filename')]);
 assert.equal(new Set(names).size,names.length,'Unique catalogue filenames');
 assert.deepEqual(names.slice().sort(),fs.readdirSync(root).filter(n=>n.endsWith('.csv')&&n!=='catalogue.csv').sort(),'Every public CSV must have exactly one catalogue entry');
 for(const a of c.rows){
  const m=Object.fromEntries(c.header.map((h,i)=>[h,a[i]]));
  assert.match(m.filename,/^[A-Za-z0-9_]+\.csv$/);const raw=fs.readFileSync(path.join(root,m.filename),'utf8');
  assert.equal(U.table(raw).rows.length,Number(m.rows),m.filename);
  if(m.group==='Synthetic demonstration'){const d=C.importTable(raw);assert.equal(d.rows.length,Number(m.rows));assert.ok(d.columns.length>=6&&d.rows.every(r=>r.Z===null&&r.N===null));assert.equal(W.snapshot({...d,inputRaw:raw}).text,raw);continue;}
  if(m.group==='Complete evaluated inputs (Studio)'){const d=C.importTable(raw);assert.equal(d.rows.length,Number(m.rows));assert.ok(d.columns.length>=8);assert.ok(d.rows.every(r=>r.A===r.Z+r.N));assert.equal(W.snapshot({...d,inputRaw:raw}).text,raw);continue;}
  const p=U.parse(raw);assert.ok(p.rows.length,m.filename);assert.equal(p.duplicates,0,m.filename);
  let usable=0;
  for(const state of U.stateChoices(p)){
    if(!p.rows.some(r=>r.state===state&&Number.isFinite(r.values.value)))continue;
    const t=T.adapt(p,{...options,customUnit:m.unit,sigmaColumn:p.valueColumns.includes('sigma')?'sigma':'',state});
    assert.ok(t.rows.every(r=>Number.isFinite(r.value)&&r.unit===m.unit&&(r.sigma===null||r.sigma>=0)),m.filename);usable+=t.rows.length;
  }
  assert.ok(usable>0,m.filename);
 }
 const literature=U.parse(fs.readFileSync(path.join(root,'Literature_E2plus_NuDat3_78Ni_2019.csv'),'utf8'));
 assert.equal(literature.rows.length,667);
 const ni=literature.rows.find(r=>r.Z===28&&r.N===50);
 assert.equal(ni.values.value,2600);assert.equal(ni.values.sigma,33);
 const p=U.parse(fs.readFileSync(path.join(root,'NUBASE2026_114Ag_known_states.csv'),'utf8'));
 assert.deepEqual(p.rows.map(r=>[r.state,r.values.value]),[['g',-84923.4],['m',-84724.5]]);
 assert.ok(c.rows.every(r=>!r[0].includes('review_')), 'private review data must never ship in public examples');
});
test('CSV and TXT session retain selected state and colour scale',()=>{
 const raw='Z,N,state,value\n47,49,m,1',o={...options,sigmaColumn:'',state:'m',scale:'log'};
 for(const fmt of ['csv','txt']){const result=T.restore(T.portableDelimited(raw,o,{},fmt));assert.equal(result.text,raw);assert.deepEqual(result.options,o);}
});

test('all catalogue example files survive three CSV and TXT session round trips for each usable source state',()=>{
 const c=U.table(fs.readFileSync(path.join(root,'catalogue.csv'),'utf8'));
 assert.ok(c.rows.length>=47,'Retain all 46 historical examples plus the new literature table');
 const names=c.rows.map(r=>r[c.header.indexOf('filename')]);
 assert.equal(new Set(names).size,names.length,'Unique catalogue filenames');
 assert.deepEqual(names.slice().sort(),fs.readdirSync(root).filter(n=>n.endsWith('.csv')&&n!=='catalogue.csv').sort(),'Every public CSV must have exactly one catalogue entry');
 let cycles=0;
 for(const a of c.rows){
  const m=Object.fromEntries(c.header.map((h,i)=>[h,a[i]]));
  const raw=fs.readFileSync(path.join(root,m.filename),'utf8');
  if(m.group==='Synthetic demonstration'){for(let i=0;i<6;i++){const d=C.importTable(raw);assert.equal(W.snapshot({...d,inputRaw:raw}).text,raw);cycles++;}continue;}
  if(m.group==='Complete evaluated inputs (Studio)'){for(const name of [m.filename,m.filename.replace(/\.csv$/,'.txt')]){const original=fs.readFileSync(path.join(root,name),'utf8'),d=C.importTable(original);assert.deepEqual(C.readTable(original),C.readTable(raw));assert.equal(W.snapshot({...d,inputRaw:original}).text,original);cycles+=3;}continue;}
  const p=U.parse(raw);
  for(const state of U.stateChoices(p)){
   if(!p.rows.some(r=>r.state===state&&Number.isFinite(r.values.value)))continue;
   const o={quantity:'custom',unit:'custom',customUnit:m.unit,valueColumn:'value',sigmaColumn:p.valueColumns.includes('sigma')?'sigma':'',state,label:m.label,reference:m.source,scale:m.scale};
   const series={ame:true,mine:false,'model:frdm2012':false};
   const first=T.adapt(p,o);
   for(const format of ['csv','txt']){
    let text=raw,opt=o,checked=series;
    for(let i=0;i<3;i++){
     const saved=T.portableDelimited(text,opt,checked,format);assert.ok(T.isPortable(saved),m.filename);
     const restored=T.restore(saved);
     assert.equal(restored.text,raw,m.filename);assert.deepEqual(restored.options,o);assert.deepEqual(restored.series,series);
     assert.deepEqual(T.adapt(U.parse(restored.text),restored.options),first,m.filename+' '+state+' '+format+' '+i);
     text=restored.text;opt=restored.options;checked=restored.series;cycles++;
    }
   }
  }
 }
 assert.ok(cycles>=c.rows.length*6,cycles);
 console.log('Verified example-state session round trips:',cycles);
});
test('equivalent CSV, TSV, whitespace TXT and legacy JSON preserve state identities and zero versus missing sigma',()=>{
 const csv='Z,N,A,state,value,sigma,unit\n47,49,96,g,-64656.69,0.95,keV\n47,49,96,m,-64541.7,0,keV\n47,50,97,g,-70935.3,,keV';
 const tsv=csv.replaceAll(',', '\t');
 const txt='Z N A state value sigma unit\n47 49 96 g -64656.69 0.95 keV\n47 49 96 m -64541.7 0 keV\n47 50 97 g -70935.3 NaN keV';
 const json=JSON.stringify([{Z:47,N:49,A:96,state:'g',value:-64656.69,sigma:.95,unit:'keV'},{Z:47,N:49,A:96,state:'m',value:-64541.7,sigma:0,unit:'keV'},{Z:47,N:50,A:97,state:'g',value:-70935.3,sigma:null,unit:'keV'}]);
 const opt={...options,state:undefined};const expected=T.adapt(U.parse(csv),opt);
 for(let pass=0;pass<3;pass++)for(const raw of [csv,tsv,txt,json])assert.deepEqual(T.adapt(U.parse(raw),opt),expected);
});

test('JYFLTRAP 2021–2026: complete coverage and distinct measured states',()=>{
 const sc=U.parse(fs.readFileSync(path.join(root,'JYFLTRAP_2021_2026_scope.csv'),'utf8'));
 const me=U.parse(fs.readFileSync(path.join(root,'JYFLTRAP_2021_2026_mass_excess.csv'),'utf8'));
 assert.equal(sc.rows.length,133);assert.equal(sc.errors.length,0);assert.equal(sc.duplicates,0);
 assert.equal(sc.rows.filter(r=>r.values.state_or_isomer_resolved===1).length,48);
 assert.equal(me.rows.length,129);assert.equal(me.errors.length,0);assert.equal(me.duplicates,0);
 assert.equal(new Set(me.rows.map(r=>[r.Z,r.N,r.state].join(','))).size,129);
 assert.equal(new Set(me.rows.map(r=>[r.Z,r.N].join(','))).size,87);
 assert.equal(sc.rows.find(r=>r.Z===47&&r.N===67).values.state_or_isomer_resolved,0);
 assert.deepEqual(me.rows.filter(r=>r.Z===47&&r.N===67).map(r=>r.state),['g']);
 assert.deepEqual(me.rows.filter(r=>r.Z===47&&r.N===49).map(r=>r.state),['g','m']);
 assert.equal(me.rows.find(r=>r.Z===57&&r.N===92).state,'unassigned');
 assert.equal(me.rows.find(r=>r.Z===47&&r.N===71&&r.state!=='g').state,'unresolved_mix');
 assert.ok(me.rows.every(r=>Number.isFinite(r.values.value)&&r.values.sigma>0&&/^10\./.test(r.raw.doi)));
});

test('hypothetical separation/excitation tables never become adopted masses, including direct mass CSV and TXT imports',()=>{
 const MM=require('../static/js/measured-masses.js');
 const cfg=JSON.parse(fs.readFileSync(path.join(root,'scientific-presets.json'),'utf8'));
 for(const p of cfg.presets.filter(x=>x.scenario)){
  const state=p.scenario.state,base=cfg.presets.find(x=>x.id===p.scenario.base_id);
  const old=T.adapt(U.parse(fs.readFileSync(path.join(root,base.file),'utf8')),{...options,state});
  const baseline=old.rows.find(r=>r.Z===Number(p.target==='100Sn'?50:47)&&r.N===Number(p.target==='100Sn'?50:47));
  assert.equal(baseline.estimated,true);assert.equal(baseline.sigmaEstimated,true);
  for(const format of ['csv','txt']){
   const raw=fs.readFileSync(path.join(root,p.file.replace('.csv','.'+format)),'utf8'),parsed=U.parse(raw);
   const t=T.adapt(parsed,{...options,state}),hit=t.rows.find(r=>r.hypothetical);
   assert.ok(hit);assert.equal(hit.inputValue,p.expected[0]);assert.equal(hit.inputSigma,p.expected[1]);assert.equal(hit.estimated,false);assert.equal(hit.sigmaEstimated,false);
   assert.equal(hit.evaluatedValueRaw,p.scenario.baseline[0]+'#');assert.equal(hit.evaluatedSigmaRaw,p.scenario.baseline[1]+'#');
   const forbidden=T.adapt(parsed,{...options,state,quantity:'me',unit:'keV'});assert.equal(forbidden.massAdoptable,false);assert.throws(()=>T.massRows(forbidden),/mass_quantity/);
   let records=MM.parse(raw);
   for(let i=0;i<3;i++){assert.ok(records.every(r=>r.scenario_id===p.id));assert.ok(records.every(r=>r.quantity===p.scenario.quantity));for(const r of records)assert.throws(()=>MM.normalize({...r,quantity:'me'},0,{}),/quantity/);records=MM.parse(MM.csv(records));}
  }
 }
 assert.equal(T.formatMeasurement(32291,557,{notation:'plusminus',estimated:true,sigmaEstimated:true}),'32291# ± 557#');
 assert.equal(T.formatMeasurement(1350,400,{estimated:true,sigmaEstimated:true}),'1350#(400#)');
});

test('chart bracketed units and flagged numerical tokens preserve values and uncertainty',()=>{
 const p=U.parse('Z,N,value [keV],value [keV]_sigma,comment\n28,50,2.500#,0.2#,test');
 const q=U.infer(p);assert.equal(q.unit,'keV');assert.equal(q.label,'value');assert.equal(q.valueColumn,'value [keV]');assert.equal(q.sigmaColumn,'value [keV]_sigma');assert.equal(p.rows[0].raw['value [keV]'],'2.500#');assert.equal(p.rows[0].values[q.valueColumn],2.5);
 const t=T.adapt(p,{quantity:'custom',unit:'custom',customUnit:q.unit,valueColumn:q.valueColumn,sigmaColumn:q.sigmaColumn});assert.equal(t.rows[0].estimated,true);assert.equal(t.rows[0].sigmaEstimated,true);assert.equal(t.rows[0].sigma,0.2);
 const mass=T.adapt(p,{quantity:'me',unit:'keV',valueColumn:q.valueColumn,sigmaColumn:q.sigmaColumn});assert.equal(mass.massAdoptable,false);
 const mixed=U.parse('Z,N,value,unit\n28,50,1,keV\n28,51,2,MeV');assert.equal(U.infer(mixed).unit,'');
});
