const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js'),U=require('../static/js/chart-user-data.js'),T=require('../static/js/chart-typed-data.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3'),read=n=>fs.readFileSync(path.join(folder,n),'utf8'),manifest=JSON.parse(read('mass-filter-recipes.json')),cfg=JSON.parse(read('scientific-presets.json')),g=JSON.parse(read('example-guides.json'));
test('one static or live preset per engine mass quantity, plus NUBASE half-life',()=>{
 assert.equal(cfg.presets.filter(x=>!x.tutorial).length,58);
 assert.equal(cfg.presets.filter(x=>x.tutorial).length,2);
 assert.equal(manifest.coverage.mass_columns,40);
 assert.deepEqual(Object.keys(W.liveCurvature).sort(),['RN','RN_OES',...Object.keys(require('../static/js/mass-surface.js').paper)].sort());
 assert.deepEqual([...Object.keys(manifest.coverage.quantity_to_preset).filter(k=>k!=='half_life'),...Object.keys(W.liveCurvature)].sort(),Object.keys(W.quantities).sort());
 for(const key of Object.keys(W.liveCurvature))assert.equal(W.liveCurvature[key].z,key);
 for(const [q,id] of Object.entries(manifest.coverage.quantity_to_preset)){
  const p=cfg.presets.find(x=>x.id===id);assert.ok(p,q);assert.ok(g.scientific[id]?.hint?.en&&g.scientific[id]?.hint?.zh,q);assert.ok(/^AME2026_|^NUBASE2026_/.test(p.file),q);
 }
});
test('all derived source records and raw flags are identical in CSV/TXT and never adoptable as masses',()=>{
 let total=0;
 for(const p of manifest.recipes.filter(x=>x.kind==='derived')){
  const raw=read(p.file),txt=read(p.file.replace('.csv','.txt'));
  assert.deepEqual(C.readTable(raw),C.readTable(txt));
  const d=C.importTable(raw),k=n=>d.columns.find(c=>c.label===n)?.key;
  assert.equal(d.rows.length,p.rows);total+=d.rows.length;
  assert.ok(d.rows.every(r=>r.state==='g'&&r.catalogueState&&r.sourceLine&&r.scenarioId==='derived-AME2026-'+p.quantity&&r.sourceKind.startsWith('Derived from AME2026')));
  const a=C.prepare(d.rows,{keys:['N','Z','value'].map(k),limits:[p.N,p.Z,[]],parity:p.parity});
  assert.equal(a.points.length,p.selected_rows);
  const target=a.points.find(x=>x.row.label===p.target);assert.ok(target);assert.deepEqual([target.ds[2].v,target.ds[2].s],p.expected);
  assert.deepEqual([target.ds[2].estimated,target.ds[2].sigmaEstimated],p.flags);
  const typed=T.adapt(U.parse(raw),{quantity:'me',unit:'keV',valueColumn:'value',sigmaColumn:'sigma',state:'g'});
  assert.equal(typed.massAdoptable,false);
 }
 assert.equal(total,3998);
});

test('offline curvature examples retain all parities, explicit diagonal uncertainties and cannot adopt derived data as masses',()=>{
 for(const q of ['RN','RN_OES']){
  const p=cfg.presets.find(x=>x.tutorial&&x.observable===q);assert.ok(p);assert.equal(p.parity,'all');assert.match(p.note,/diagonal uncertainty approximation only/i);
  const raw=read(p.file);assert.deepEqual(C.readTable(raw),C.readTable(read(p.file.replace('.csv','.txt'))));const d=C.importTable(raw);
  assert.equal(d.rows.length,151);assert.ok(d.rows.every(r=>r.state==='g'&&r.sourceKind.includes('teaching only')));
  const a=T.adapt(U.parse(raw),{quantity:'me',unit:'keV',valueColumn:'value',sigmaColumn:'sigma',state:'g'});assert.equal(a.massAdoptable,false);
  assert.ok(g.scientific[p.id].hint.en&&g.scientific[p.id].hint.zh);
 }
});
