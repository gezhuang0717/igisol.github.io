const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),U=require('../static/js/chart-user-data.js'),T=require('../static/js/chart-typed-data.js'),W=require('../static/js/nuclear-studio-workspace.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3'),read=n=>fs.readFileSync(path.join(folder,n),'utf8'),file='Li6_11_AMe2026_halo_charge_radii.csv';
const named=(d,n)=>d.columns.find(c=>c.label===n)?.key;
function checkText(scene){
 const txt=scene.shapes.filter(x=>x.type==='text');
 for(const a of txt){assert.ok(a.bounds.x0>=0&&a.bounds.y0>=0&&a.bounds.x1<=scene.width&&a.bounds.y1<=scene.height,a.text);
 for(const b of txt){if(a===b)continue;assert.ok(!(a.bounds.x0<b.bounds.x1&&a.bounds.x1>b.bounds.x0&&a.bounds.y0<b.bounds.y1&&a.bounds.y1>b.bounds.y0),'overlap '+a.text+' / '+b.text);}}
 assert.doesNotMatch(R.svg(scene),/\b(?:NaN|Infinity|undefined)\b|\[fm\] \(fm\)|fm \(fm\)/);
}
test('lithium exact source join, unbound 10Li, no inferred radius or mass adoption',()=>{
 const raw=read(file),p=W.parse(raw),sources=['AME2026_S2n_scientific_example.csv','AME2026_neutron_separation_energy.csv','LiveChart_ground_state_charge_radius.csv'].map(n=>W.parse(read(n)).rows);
 assert.equal(p.rows.length,6);assert.deepEqual(p.rows.map(r=>+r.A),[6,7,8,9,10,11]);
 for(const r of p.rows){
  const [a,b,c]=sources.map(rs=>rs.find(s=>s.nuclide===r.nuclide&&s.state===r.state));
  assert.equal(r.value_raw,a.value_raw);assert.equal(r.sigma_raw,a.sigma_raw);
  assert.equal(r['S_n [keV]'],b.value);assert.equal(r['S_n [keV]_sigma'],b.sigma);
  assert.equal(r['RMS charge radius [fm]'],c?.value||'');assert.equal(r['RMS charge radius [fm]_sigma'],c?.sigma||'');
 }
 const unbound=p.rows.find(r=>r.A==='10');assert.equal(+unbound['S_n [keV]'],-26.4045);assert.equal(unbound['RMS charge radius [fm]'],'');assert.equal(unbound['RMS charge radius [fm]_sigma'],'');
 const li11=p.rows.at(-1);assert.equal(+li11.value,369.2826);assert.equal(+li11.sigma,.6424);assert.equal(+li11['RMS charge radius [fm]'],2.482);assert.equal(+li11['RMS charge radius [fm]_sigma'],.043);
 assert.equal(T.adapt(U.parse(raw),{quantity:'me',unit:'keV',valueColumn:'value',sigmaColumn:'sigma',state:'g'}).massAdoptable,false);
});
test('three replays: both input formats, two marginal-error panels, five widths; labels show actual plotted Z quantity',()=>{
 assert.deepEqual(W.parse(read(file)).rows,W.parse(read(file.replace('.csv','.txt'))).rows);
 for(let pass=0;pass<3;pass++)for(const ext of ['csv','txt']){
  const d=C.importTable(read(file.replace('.csv','.'+ext))),key=n=>named(d,n);
  assert.equal(d.columns.find(c=>c.label==='RMS charge radius [fm]_sigma').unit,'fm');
  assert.equal(d.columns.find(c=>c.label==='Delta r2 vs 6Li [fm²]_sigma').unit,'fm²');
  const axes=[key('A'),key('Z')];
  for(const [name,label,unit,count,v,e] of [['value','S₂ₙ','keV',6,369.28,.64],['RMS charge radius [fm]','RMS charge radius [fm]','fm',5,2.482,.043]]){
   const q=C.prepare(d.rows,{keys:[...axes,key(name)]}),before=JSON.stringify(q);assert.equal(q.points.length,count);
   for(const width of [300,320,390,850,1440]){
    const s=R.build(q,{mode:'scatter',plane:'xz',labels:['A','Z',label],units:['','',unit],integerAxes:[true,true,false],highlightNuclide:'11Li',highlightLabel:true,labelValues:true,errorMode:'z',legend:false,title:'Lithium isotope chain · '+label,customAnnotation:'AME2026 and 2011 charge-radius reference'},width,420);
    assert.equal(s.rendered,count);assert.equal(s.errorBars,count);
    const h=s.shapes.find(x=>x.kind==='highlight');assert.ok(h,h?.text);assert.ok(h.text.includes(String(v))&&h.text.includes(String(e))&&h.text.endsWith(unit),h.text);
    checkText(s);
   }
   assert.equal(JSON.stringify(q),before);
  }
  const axes3=[key('A'),key('value'),key('RMS charge radius [fm]')],q=C.prepare(d.rows,{keys:axes3});assert.equal(q.points.length,5);assert.ok(q.points.every(p=>p.row.label!=='10Li'));
  for(const plane of ['3d','xy','xz','yz'])checkText(R.build(q,{mode:'scatter',plane,labels:['A','S₂ₙ','RMS charge radius'],units:['','keV','fm'],errorMode:'xyz'},850,620));
 }
});
test('title line spacing and uncertainty units; original scientific labels retained',()=>{
 assert.deepEqual(C.columnParts('RMS charge radius [fm]_sigma'),{name:'σ(RMS charge radius)',unit:'fm'});
 assert.equal(C.columnCaption('Flight time [µs]','µs'),'Flight time (µs)');
 assert.equal(C.columnCaption('Flight time [µs]_sigma','µs'),'σ(Flight time) (µs)');
 assert.equal(C.columnCaption('BE/A (keV/nucleon)','keV/nucleon'),'BE/A (keV/nucleon)');
 assert.equal(R.wrapText('Nuclear charge radius of ¹¹Li (fm)',120,12,4).join(' '),'Nuclear charge radius of ¹¹Li (fm)');
 const d=C.importTable('A,Z,value,sigma\n6,3,2.589,.039\n11,3,2.482,.043'),p=C.prepare(d.rows,{keys:['c0','c1','c2']});
 const s=R.build(p,{mode:'scatter',plane:'xz',labels:['Mass number','Z','RMS charge radius'],units:['','','fm'],title:'A long scientific title for the lithium halo charge radius',customAnnotation:'An independent second caption with uncertainty information'},300,560);
 assert.ok(s.shapes.filter(x=>x.kind==='title').length>=2);assert.ok(s.shapes.some(x=>x.kind==='userCaption'));checkText(s);
});
