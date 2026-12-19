const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js');
const examples=path.join(__dirname,'../static/data/examples/nudat3');
const read=f=>fs.readFileSync(path.join(examples,f),'utf8');
// Exercise the same UI functions used on main and projection canvases.
const ui=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8');
const methods=ui.slice(ui.indexOf('function axisSigmaStats('),ui.indexOf('function reviewScientificRows('));
const helpers=Function('C','col','values','WL','t',methods+';return {axisSigmaStats,valueCovariance,viewStats}');
function fixture(csv,name='local'){
 const data=C.scienceData(C.importTable(csv));
 const fn=helpers(C,k=>data.columns.find(c=>c.key===k),()=>name,en=>en,String);
 const keys=C.defaultPlotAxes(data.columns,data.rows.some(C.validNuclearIdentity));
 const prep=C.prepare(data.rows,{keys});
 return {fn,keys,prep,data};
}
test('N and Z are exact for nuclides, zero is reported and unknown is distinct',()=>{
 const {fn,keys,prep}=fixture('N,Z,value,value_sigma\n80,50,2.1,0.2\n81,50,2.5,0.1\n82,50,3,0\n82,51,2.2,0.1');
 assert.equal(fn.axisSigmaStats(prep.points,keys).unknown,0);
 prep.points[1].ds[2].s=null;
 for(const p of [prep,...['nz','na','za'].map(pair=>C.nuclearPlane(prep,pair))]){
  assert.deepEqual(fn.axisSigmaStats(p.points,keys),{unknown:1,flagged:0,axes:[0,0,1]});
 }
 const xyz=fixture('X,Y,Z,X_sigma,Y_sigma\n1,2,3,0,0');
 assert.deepEqual(xyz.fn.axisSigmaStats(xyz.prep.points,xyz.keys).axes,[0,0,1]);
 const bad=fixture('N,Z,A,value,sigma\n80,50,130,1,1\n80,50,140,1,1');
 assert.equal(bad.fn.axisSigmaStats(bad.prep.points,bad.keys).unknown,1);
});
test('¹³²Sn full set, filtered view, projections and single-row method labels',()=>{
 const name='AME2026_derived_d3p.csv';
 const {fn,keys,prep}=fixture(read(name),'example:'+name);
 const canvas={dataset:{}};
 for(const p of [prep,...['nz','na','za'].map(pair=>C.nuclearPlane(prep,pair))]){
  const summary=fn.viewStats(canvas,p,keys);
  assert.equal(p.points.length,190);
  assert.equal(canvas.dataset.unknownSigmaRows,'0');
  assert.equal(canvas.dataset.covarianceCounts,'[32,100,58,0]');
  assert.equal(fn.axisSigmaStats(p.points,keys).flagged,58);
  assert.match(summary,/AMDC 32.*partial AMDC 100.*diagonal 58/);
  const tin=p.points.filter(t=>t.row.label==='132Sn');
  assert.equal(fn.valueCovariance(tin,keys).title,'AMDC');
  assert.equal(fn.valueCovariance(p.points,keys).title,'mixed covariance');
  const diag=p.points.filter(t=>t.ds[2].basis.startsWith('Diagonal'));
  assert.equal(fn.valueCovariance(diag,keys).title,'diagonal');
  assert.equal(fn.valueCovariance([],keys),null);
 }
});
test('21 AME-derived source tables agree with both downloadable catalogues',()=>{
 const a=C.readTable(read('catalogue.csv')),b=C.readTable(read('catalogue.txt'));
 assert.deepEqual(a,b);
 const total=[0,0,0,0];
 let n=0;
 for(const row of a.rows){
  const name=row[a.header.indexOf('filename')];
  if(!name.startsWith('AME2026_derived_'))continue;
  const {fn,keys,prep}=fixture(read(name),'example:'+name);
  const {counts}=fn.valueCovariance(prep.points,keys);
  assert.equal(counts.reduce((x,y)=>x+y),Number(row[a.header.indexOf('rows')]));
  assert.ok(row[a.header.indexOf('note')].includes('AMDC '+counts[0]+' / AMDC with independent uncovered inputs '+counts[1]+' / diagonal '+counts[2]),name);
  counts.forEach((v,i)=>total[i]+=v);
  n++;
 }
 assert.equal(n,21);
 assert.deepEqual(total,[789,2182,1027,0]);
});
