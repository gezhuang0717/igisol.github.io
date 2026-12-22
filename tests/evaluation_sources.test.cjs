const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const P=require('../static/js/physics.js');
const read=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'../static/data',name),'utf8'));
const currentStates=read('nuclear-states2026.json'),currentMasses=read('ame2026.json');
const oldStates=read('nuclear-states.json'),oldMasses=read('ame2020.json');
const near=(actual,expected,tol)=>assert.ok(Math.abs(actual-expected)<=tol,`${actual} != ${expected}`);
const element=(prefix='/igisol.github.io/data/',overrides={})=>{
  const attributes={'data-catalogue':prefix+'nuclear-states2026.json','data-ame':prefix+'ame2026.json',
    'data-src':prefix+'nubase2026.json','data-catalogue-2020':prefix+'nuclear-states.json',
    'data-ame-2020':prefix+'ame2020.json','data-src-2020':prefix+'nubase2020.json',...overrides};
  return {getAttribute:name=>attributes[name]??null};
};

test('default evaluation is 2026 and historical selection is explicit',()=>{
  assert.equal(P.evaluationYear(''),'2026');
  assert.equal(P.evaluationYear('?nuclide=133Cs&evaluation=2020'),'2020');
  assert.throws(()=>P.evaluationYear('?evaluation=2024'),/Unsupported/);
  assert.equal(P.evaluationLabel('AME2020 / NUBASE2020, CODATA2018','2026'),'AME2026 / NUBASE2026, CODATA2018');
  assert.equal(P.C.version,'CODATA2022');
  assert.equal(P.constantsFor('2020').uKeV,931494.10242);
  assert.equal(P.constantsFor('AME2026').uKeV,931494.10372);
});

test('paired URLs retain root, project and later JYU prefixes',()=>{
  for(const prefix of ['/data/','/igisol.github.io/data/','/~zgexy/data/']){
    const now=P.evaluationSources(element(prefix),'2026'),old=P.evaluationSources(element(prefix),'2020');
    assert.equal(now.ame,prefix+'ame2026.json');assert.equal(now.catalogue,prefix+'nuclear-states2026.json');
    assert.equal(old.ame,prefix+'ame2020.json');assert.equal(old.catalogue,prefix+'nuclear-states.json');
    assert.equal(old.chart,prefix+'nubase2020.json');assert.equal(now.stateEdition,'NUBASE2026');
  }
  assert.throws(()=>P.evaluationSources(element('/data/',{'data-ame-2020':null}),'2020'),/Missing paired/);
});

test('mixed, unlabelled and mismatched source catalogues are rejected',()=>{
  assert.throws(()=>P.catalogue(currentStates,oldMasses),/Mixed mass\/state/);
  assert.throws(()=>P.catalogue(oldStates,currentMasses),/Mixed mass\/state/);
  assert.throws(()=>P.catalogue({...currentStates,source:{name:'unverified'}},currentMasses),/edition metadata/);
  assert.throws(()=>P.catalogue({...currentStates,source:{...currentStates.source,mass_sha256:'different-source'}},currentMasses),/checksums disagree/);
});

test('published 2026 masses and isomer excitation enter retained teaching physics',()=>{
  const cat=P.catalogue(currentStates,currentMasses),cs=cat.resolve('133Cs'),xe=cat.resolve('133Xe'),xm=cat.resolve('133Xe[m]');
  // Independent published-record values; these are not copied from the catalogue result.
  near(cs.M,133-88070.944/P.C.uKeV,1e-12);near(cs.e,.008,1e-12);
  near(cat.resolve('12C').M,12,1e-12);
  const d=P.combine([1,xm.value],[-1,xe.value]);
  near(d.v*P.C.uKeV,233.221,1e-9);near(d.e*P.C.uKeV,.015,1e-12);
  assert.equal(cs.source,'AME2026');assert.equal(xm.source,'AME2026 + NUBASE2026 excitation');
  assert.equal(cat.metadata.mass_edition,'AME2026');assert.equal(cat.metadata.state_edition,'NUBASE2026');
  assert.ok(P.frequency(xm,7)<P.frequency(xe,7));
  const params={laps:1000,referenceUs:10,lapUs:8,widthNs:20,broadeningNs:0,delayUs:0};
  assert.ok(P.mrtof([xe,xm],params).species[1].time>P.mrtof([xe,xm],params).species[0].time);
});

test('source identities preserve historical values and prevent cross-edition cancellation',()=>{
  const old=P.catalogue(oldStates,oldMasses).resolve('133Cs'),now=P.catalogue(currentStates,currentMasses).resolve('133Cs');
  near(old.M,133-88070.943/P.constantsFor('2020').uKeV,1e-12);
  assert.equal(old.source,'AME2020');
  assert.equal(Object.keys(P.combine([1,old.value],[-1,now.value]).terms).length,2);
  assert.equal(Object.keys(P.combine([1,now.value],[-1,now.value]).terms).length,0);
});

test('small physical sensitivities survive and shared unknown errors cancel before propagation',()=>{
  const tiny=P.combine([1e-18,P.primitive('small',2,3)]);
  near(tiny.v,2e-18,1e-33);near(tiny.e,3e-18,1e-33);
  const unknown=P.primitive('shared',100,null);
  assert.equal(P.combine([1,unknown],[-1,unknown]).e,0);
  assert.throws(()=>P.combine([NaN,unknown]),/finite/);
});

test('repeating a calibrant does not average away its common mass uncertainty',()=>{
  const ion=P.catalogue(currentStates,currentMasses).resolve('133Cs');
  const c={ion,nc:808542.788,snc:.002,nm:1653.063,snm:.01};
  const cal=P.trapCalibration([c,c]);
  const commonMassRelative=ion.e/P.C.uKeV/ion.ionMassU;
  const expected=cal.B*Math.hypot(commonMassRelative,c.snc/c.nc/Math.sqrt(2));
  near(cal.sB,expected,1e-20);
  near(P.calibratedPenning(ion,cal).snc,c.snc/Math.sqrt(2),1e-12);
});

test('an identical ion and calibrant cancels even an unknown mass uncertainty',()=>{
  const base=P.catalogue(currentStates,currentMasses).resolve('133Cs');
  const ion={...base,e:null,value:P.primitive('same-unknown-mass',base.M,null)};
  const c={ion,nc:808542.788,snc:.002,nm:1653.063};
  const cal=P.trapCalibration([c]);
  assert.equal(cal.sB,null);
  near(P.calibratedPenning(ion,cal).snc,.002,1e-12);
});

test('arithmetic field average uses its exact derivative for inconsistent calibrants',()=>{
  const cat=P.catalogue(currentStates,currentMasses),cs=cat.resolve('133Cs'),rb=cat.resolve('85Rb');
  const cal=P.trapCalibration([
    {ion:cs,nc:808542.788,snc:.002,nm:1653.063},
    {ion:cs,nc:850000,snc:.004,nm:1653.063}
  ]);
  const f=P.calibratedPenning(rb,cal);
  const measurement=cal.list.map((c,i)=>cal.weights[i]*c.B/cal.B*c.snc/c.nc);
  const expected=f.nc*Math.hypot(...measurement,cs.e/P.C.uKeV/cs.ionMassU,rb.e/P.C.uKeV/rb.ionMassU);
  near(f.snc,expected,1e-12);
  assert.throws(()=>cat.resolve('133Cs',{massSource:'unverified'}),/Unknown|Unsupported/);
});

test('molecular flight survival accounts for every radioactive nucleus',()=>{
  const cat=P.catalogue(currentStates,currentMasses),one=cat.resolve('133Xe'),two=cat.resolve('133Xe2');
  const p={laps:1000,referenceUs:10,lapUs:8,widthNs:20,broadeningNs:0,delayUs:0};
  const x=P.mrtof([one,two,cat.resolve('12C16O2')],p).species;
  const tHalf=one.atoms[0].state.half_life.seconds;
  near(x[1].survival,Math.exp(-Math.LN2*x[1].flight*1e-9*2/tHalf),1e-15);
  assert.equal(x[2].survival,1);
  assert.throws(()=>P.calibration(100,100,one,1,0,NaN),/finite/);
  assert.throws(()=>P.calibration(100,100,one,1.5,0),/integer/);
});

test('selected-edition loader rejects mislabeled assets and retries transient failures without changing edition',async()=>{
  const previous=global.fetch,calls=[];
  try{
    global.fetch=async url=>({ok:true,json:async()=>url.endsWith('ame2026.json')?oldMasses:oldStates});
    await assert.rejects(P.loadEvaluation(element('/wrong-selection/'),'2026'),/do not match selected/);
    let fail=true;
    global.fetch=async url=>{
      calls.push(url);
      if(fail)return {ok:false,status:503};
      return {ok:true,json:async()=>url.endsWith('ame2026.json')?currentMasses:currentStates};
    };
    await assert.rejects(P.loadEvaluation(element('/retry/'),'2026'),/503/);
    fail=false;
    const data=await P.loadEvaluation(element('/retry/'),'2026');
    assert.equal(data.metadata.mass_edition,'AME2026');assert.equal(calls.length,4);
    assert.ok(calls.every(url=>url.includes('2026')));
  }finally{global.fetch=previous;}
});

test('current calibration, Games and workbenches have visible edition controls and content-versioned Lab scripts',()=>{
 const readText=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 for(const name of ['calibration-panel','measurement-workbench']){const html=readText('layouts/_partials/zg/'+name+'.html');assert.match(html,/data-page-evaluation/);assert.match(html,/value="2026" selected/);assert.ok(html.includes('data-ame="{{ "data/ame2026.json"'));}
 const html=readText('layouts/_shortcodes/lab.html');for(const name of ['physics','calibration','workbenches'])assert.ok(html.includes('readFile "static/js/'+name+'.js" | sha256'));
 for(const name of ['games','workbenches'])assert.ok(readText('static/js/'+name+'.js').includes('calEl.dataset.activeEvaluation!==evaluation.edition'));
});
test('double-trap calibration actually uses current masses and current isomer excitation',()=>{
 const now=P.catalogue(currentStates,currentMasses),old=P.catalogue(oldStates,oldMasses);
 const make=cat=>P.doubleTrapCalibration({traps:{'1':[{ion:cat.resolve('97Mo'),nc:1108887.227,snc:0,nm:1653.063,snm:0}],'2':[{ion:cat.resolve('133Cs'),nc:808542.788,snc:0,nm:1653.063,snm:0}]},tof:{rfqT1:{ion:cat.resolve('82Se'),t:177},t1T2:{ion:cat.resolve('133Cs'),t:47.3}}},'fixed-minus');
 const a=make(now),b=make(old);assert.notEqual(a.traps['2'].B,b.traps['2'].B);
 const cs=P.doubleTrapFrequencies(now.resolve('133Cs'),a);near(cs.trap2.nc,808542.788,1e-8);
 const g=now.resolve('133Xe'),m=now.resolve('133Xe[m]');assert.equal(g.source,'AME2026');assert.equal(m.source,'AME2026 + NUBASE2026 excitation');assert.ok(P.doubleTrapFrequencies(m,a).trap2.nc<P.doubleTrapFrequencies(g,a).trap2.nc);
});
