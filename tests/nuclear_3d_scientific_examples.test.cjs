const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3'),cfg=JSON.parse(fs.readFileSync(path.join(folder,'scientific-presets.json'),'utf8'));
for(const p of cfg.presets)test('scientific example '+p.id,()=>{
 const d=C.importTable(fs.readFileSync(path.join(folder,p.file),'utf8')),key=n=>d.columns.find(c=>c.label===n).key;
 const a=C.prepare(d.rows,{keys:[key('N'),key('Z'),key('value')],limits:[p.N,p.Z,[]],parity:p.parity}),hits=a.points.filter(q=>q.row.label===p.target);
 assert.equal(hits.length,1);const q=hits[0],v=q.ds[2];assert.ok(Math.abs(v.v-p.expected[0])<1e-9);assert.ok(Math.abs(v.s-p.expected[1])<1e-9);
 if(p.flags){assert.equal(v.estimated,p.flags[0]);assert.equal(v.sigmaEstimated,p.flags[1]);assert.equal(String(v.rawV).includes('#'),p.flags[0]);}
 const style={mode:p.mode,plane:'3d',histMetric:'value',labels:['N','Z',p.observable],units:['','',p.unit],integerAxes:[true,true,false],binMode:'unit',palette:p.palette,highlightNuclide:p.target,highlightLabel:true,labelValues:true};
 const s=R.build(a,style,850,620);assert.ok(s.rendered>0);assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
 if(p.mode==='hist3d'){const b=s.bins.find(x=>x.single_label===p.target);assert.ok(b);assert.equal(b.height,v.v);assert.equal(b.height_sigma,v.s);}
 const result=C.exportRows(a,['N','Z',p.observable],['','',p.unit],['linear','linear','linear']);assert.equal(result.length,a.points.length+1);assert.equal(result[0].length,result[1].length);
});
test('new scientific source tables preserve explicit state identity and raw flags',()=>{for(const n of ['AME2026_S2n_scientific_example.csv','NUBASE2026_first_long_lived_isomer.csv','LiveChart_ground_state_magnetic_moment.csv','LiveChart_ground_state_charge_radius.csv']){const d=C.importTable(fs.readFileSync(path.join(folder,n),'utf8'));assert.ok(d.rows.every(r=>r.catalogueState&&r.sourceLine&&r.sourceKind));}});

test('scenario provenance survives Studio CSV/TXT imports and point exports across three cycles',()=>{
 for(const p of cfg.presets.filter(x=>x.scenario))for(const extension of ['.csv','.txt']){
  const raw=fs.readFileSync(path.join(folder,p.file.replace('.csv',extension)),'utf8');
  for(let iteration=0;iteration<3;iteration++){
   const d=C.importTable(raw),key=n=>d.columns.find(c=>c.label===n).key;
   assert.ok(d.rows.every(r=>r.scenarioId===p.id));
   const a=C.prepare(d.rows,{keys:[key('N'),key('Z'),key('value')],limits:[p.N,p.Z,[]],parity:p.parity}),point=a.points.find(q=>q.row.label===p.target);
   assert.ok(point);assert.equal(point.row.sourceKind,'User-defined hypothetical (not a measurement)');
   assert.equal(point.row.evaluatedValueRaw,p.scenario.baseline[0]+'#');
   assert.equal(point.row.evaluatedSigmaRaw,p.scenario.baseline[1]+'#');
   const [head,...rows]=C.exportRows(a,['N','Z',p.observable],['','',p.unit],['linear','linear','linear']);
   const r=rows.find(x=>x[head.indexOf('scenario_id')]===p.id&&x[head.indexOf('source_kind')]==='User-defined hypothetical (not a measurement)');
   assert.ok(r);assert.equal(r[head.indexOf('evaluated_value_raw')],'raw:'+p.scenario.baseline[0]+'#');assert.equal(r[head.indexOf('evaluated_sigma_raw')],'raw:'+p.scenario.baseline[1]+'#');
   assert.equal(r[head.indexOf('scenario_shift_keV')],p.expected[0]-p.scenario.baseline[0]);
  }
 }
});
