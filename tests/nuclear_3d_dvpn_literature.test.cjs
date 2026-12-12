const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),U=require('../static/js/chart-user-data.js'),T=require('../static/js/chart-typed-data.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3');
const cfg=JSON.parse(fs.readFileSync(path.join(folder,'scientific-presets.json'),'utf8')).presets.filter(p=>p.literature_update);
test('94Ag literature mass-filter example retains all provenance and rejects mass adoption',()=>{
 assert.equal(cfg.length,2);
 for(let pass=0;pass<3;pass++)for(const p of cfg)for(const ext of ['csv','txt']){
  const raw=fs.readFileSync(path.join(folder,p.file.replace(/\.csv$/,'.'+ext)),'utf8');
  const d=C.importTable(raw),key=n=>d.columns.find(c=>c.label===n).key;
  const a=C.prepare(d.rows,{keys:[key('N'),key('Z'),key('value')],limits:[p.N,p.Z,[]],parity:p.parity});
  const q=a.points.filter(t=>t.row.label==='94Ag');
  assert.equal(q.length,1);const r=q[0];assert.equal(r.row.catalogueState,'47-47-0');assert.equal(r.row.scenarioId,p.id);
  assert.deepEqual([r.ds[2].v,r.ds[2].s],p.expected);assert.ok(r.ds[2].estimated&&r.ds[2].sigmaEstimated);
  assert.equal(r.row.evaluatedValueRaw,'1559.086#');
  assert.equal(+r.row.scenarioShift,p.literature_update.role==='ft_estimate'?1031:0);
  if(p.literature_update.role==='ft_estimate')assert.match(r.row.sourceKind,/ft-estimated.*not directly measured/);
  const t=T.adapt(U.parse(raw),{quantity:'me',unit:'keV',valueColumn:'value',sigmaColumn:'sigma',state:'g'});
  assert.equal(t.massAdoptable,false);
  const [h,...rows]=C.exportRows(a,['N','Z','δVpn'],['','','keV'],['linear','linear','linear']);
  const out=rows.find(x=>x[h.indexOf('nuclide')]==='94Ag');
  assert.equal(out[h.indexOf('scenario_id')],p.id);
 }
});
