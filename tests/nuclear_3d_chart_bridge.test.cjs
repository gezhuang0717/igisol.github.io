'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const P=require('../static/js/physics.js'),MM=require('../static/js/measured-masses.js');
const W=require('../static/js/nuclear-studio-workspace.js');
const catalog=P.catalogue(require('../static/data/nuclear-states2026.json'),require('../static/data/ame2026.json'));
const src=fs.readFileSync(require.resolve('../static/js/nuclide-chart.js'),'utf8');
const method=src.slice(src.indexOf('    adoptedStudioMasses(){'),src.indexOf('    recalculateLocalMasses('));
const resolve=(z,n)=>{
  const s=catalog.states.get(z+'-'+n+'-0');
  return s&&s.A+s.element;
};
function snapshot(raw,policy='last',lookup=resolve){
  const table=MM.build(raw,catalog,policy);
  let flushed=false;
  const measured={flush(){flushed=true;},table(){assert.ok(flushed);return table;}};
  const reference={resolve:lookup,edition:'AME2026'};
  const api=vm.runInNewContext('({'+method+'localMassReference(){return reference;}})',{measured,reference});
  return structuredClone(api.adoptedStudioMasses());
}
const row=(nuclide,value,extra={})=>({nuclide,value,uncertainty:1,unit:'keV',quantity:'me',...extra});

test('empty, unchecked and invalid chart rows never fall back to reference masses',()=>{
  assert.deepEqual(snapshot([]),{edition:'AME2026',rows:[],skipped:[],invalid:0,policy:'last'});
  const s=snapshot([row('116Sn',-1,{use:false}),row('invalid',0),row('132Sn',1,{uncertainty:-2})]);
  assert.equal(s.invalid,2);
  assert.deepEqual(s.rows,[]);
  assert.deepEqual(snapshot([row('116Sn',-1)],'last',()=>null).skipped,['116Sn[g]']);
});

test('copy chart-adopted values in keV into a reversible private scenario',()=>{
  const data=[row('132Sn',-10),row('132Sn',-76.555,{unit:'MeV',uncertainty:0.002,reference:'Test, "edited"'}),
    row('116Sn',-88,{uncertainty:'',uncertainty_status:'unknown'})];
  const saved=structuredClone(data),s=snapshot(data);
  assert.equal(s.rows.length,2);
  const a=s.rows[0];
  assert.deepEqual([a.Z,a.N,a.A,a.nuclide,a.state,a.quantity,a.unit,a.value,a.sigma,a.input_kind],
    [50,82,132,'132Sn','g','me','keV',-76555,2,'hypothetical']);
  assert.match(a.reference,/AME2026, last.*2 Test, "edited"/);
  let text='';
  for(const input of s.rows)text=W.upsertMassDraft(text,input,resolve).text;
  const values=W.massInputs(text,resolve);
  assert.equal(values[0].reference,a.reference);
  assert.equal(values[1].e,null);
  a.value=11;
  assert.deepEqual(data,saved);
});

test('weighted policy uses the adopted chart result and checks every contributing row',()=>{
  const data=[row('132Sn',4,{reference:'A'}),row('132Sn',8,{reference:'B'})];
  const s=snapshot(data,'weighted');
  assert.equal(s.policy,'weighted');
  assert.equal(s.rows[0].value,6);
  assert.ok(Math.abs(s.rows[0].sigma-2)<1e-12);
  assert.match(s.rows[0].reference,/1 A .*2 B/);
  data[0].use=true;
  data[0].mixture=true;
  const r=snapshot(data,'weighted');
  assert.deepEqual(r.rows,[]);
  assert.deepEqual(r.skipped,['132Sn[g]']);
});

test('exclude estimates, uncertain state assignments, isomers and locked constants',()=>{
  const s=snapshot([row('132Sn','5#'),row('102Tc',1),row('96Ag[m]',2),row('1H',3),row('4He',4),row('1n',5),row('116Sn',6,{sigma_extrapolated:1})]);
  assert.equal(s.invalid,0);
  assert.deepEqual(s.rows,[]);
  assert.deepEqual(s.skipped,['132Sn[g]','102Tc[g]','96Ag[m]','1H[g]','4He[g]','1n[g]','116Sn[g]']);
});

test('a Studio URL waits for both layouts, scrolls once and respects user navigation',()=>{
  const landing=src.slice(src.lastIndexOf('  const studio=root.querySelector('),src.lastIndexOf('})();'));
  for(const cancel of [false,true]){
    const frames=[],target=new EventTarget();
    let observe,scrolls=0;
    const studio={dataset:{},open:false,querySelector:()=>null,getClientRects:()=>[{}],scrollIntoView(){scrolls++;}};
    const root={dataset:{},querySelector:()=>studio};
    vm.runInNewContext(landing,{
      root,location:{search:'?studio=3d',hash:''},quickButton:()=>({dataset:{}}),quickLabels:[],
      AbortController,URLSearchParams,window:target,requestAnimationFrame:fn=>frames.push(fn),
      MutationObserver:class {constructor(cb){observe=cb;}observe(){}disconnect(){observe=null;}}
    });
    assert.ok(studio.open);
    root.dataset.chartReady='true';observe();
    assert.equal(frames.length,0);
    studio.dataset.studioMounted='true';observe();
    assert.equal(observe,null);
    assert.equal(scrolls,0);
    if(cancel)target.dispatchEvent(new Event('wheel'));
    while(frames.length)frames.shift()();
    assert.equal(scrolls,cancel?0:1);
  }
});
