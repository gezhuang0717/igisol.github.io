const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),W=require('../static/js/nuclear-studio-workspace.js'),P=require('../static/js/physics.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3'),read=n=>fs.readFileSync(path.join(folder,n),'utf8'),key=(d,n)=>d.columns.find(c=>c.label===n)?.key;
test('all numeric columns are independent X/Y/Z, including sigma; generic rows need no nuclear coordinates',()=>{
 const raw=read('Synthetic_MRTOF_arbitrary_axes.csv'),d=C.importTable(raw);
 const k=['laps','Flight time [µs]','Initial energy [eV]','Initial angle [mrad]','Resolving power','Resolving power_sigma'].map(n=>key(d,n));
 assert.ok(k.every(Boolean));assert.equal(d.rows.length,12);assert.ok(d.rows.every(r=>r.Z===null&&r.N===null&&r.A===null));assert.equal(d.rows[0].label,'demo-1');
 for(const a of k)for(const b of k)for(const c of k){
  const axes=[a,b,c],p=C.prepare(d.rows,{keys:axes,parity:'all'});assert.equal(p.points.length,12);
  for(const [j,col] of axes.entries())assert.equal(p.points[0].raw[j],C.field(d.rows[0],col).v);
 }
 for(const axes of [[k[0],k[1],k[4]],[k[4],k[2],k[3]],[k[5],k[1],k[0]]]){
  const p=C.prepare(d.rows,{keys:axes,colourKey:k[2]});
  for(const plane of ['3d','xy','xz','yz']){
   const s=R.build(p,{mode:'scatter',plane,labels:axes.map(x=>d.columns.find(c=>c.key===x).label),errorMode:'xyz'},900,650);
   assert.equal(s.rendered,12);assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
  }
  const [h,...rows]=C.exportRows(p,axes,['','',''],['linear','linear','linear']);assert.equal(rows.length,12);assert.equal(h.length,rows[0].length);
 }
 const s=W.snapshot({...d,inputRaw:raw});assert.equal(s.text,raw);assert.deepEqual(s.map,Object.fromEntries(d.columns.map(c=>[c.key,c.key])));
 assert.deepEqual(W.parse(raw).rows,W.parse(read('Synthetic_MRTOF_arbitrary_axes.txt')).rows);
});
test('observable editing retains baseline, separate flags and arbitrary comparison columns',()=>{
 const raw=read('AME2026_S2n_scientific_example.csv');
 const edited=W.edit(raw,{nuclide:'100Sn',state:'g',value:'32100',sigma:'32',kind:'hypothetical'});
 const t=W.parse(edited),q=t.rows.find(r=>r.nuclide==='100Sn');assert.equal(q.baseline_value_raw,'32291#');assert.equal(q.baseline_sigma_raw,'557#');
 const annotated=W.annotate(edited,{nuclide:'100Sn',state:'g',annotation:'Local hypothesis'});
 const cmp=C.importTable(W.compareOriginal(annotated)),p=cmp.rows.find(r=>r.label==='100Sn');
 assert.equal(p.annotation,'Local hypothesis');assert.equal(C.field(p,key(cmp,'delta')).v,-191);assert.equal(C.field(p,key(cmp,'delta')).s,null);assert.ok(C.field(p,key(cmp,'delta')).estimated);
 assert.equal(cmp.columns.find(c=>c.label==='delta').unit,'keV');
 assert.throws(()=>W.edit(raw,{nuclide:'100Sn',state:'m',value:1}),/exactly one/);
 const added=W.edit(annotated,{nuclide:'300Sn',Z:50,N:250,state:'g',value:1,sigma:'',unit:'keV'},'add');
 assert.equal(W.parse(added).rows.length,t.rows.length+1);
 assert.equal(W.parse(W.edit(added,{nuclide:'300Sn',state:'g'},'remove')).rows.length,t.rows.length);
});
test('multiple state-resolved highlights, hide labels without deleting data',()=>{
 const d=C.importTable(read('JYFLTRAP_Ag95_96_96m_97_mass_excess_2024.csv')),p=C.prepare(d.rows,{keys:['N','Z','value'].map(x=>key(d,x))});
 const options={mode:'scatter',plane:'3d',labels:['N','Z','Mass excess'],units:['','','keV'],highlightNuclide:'96Ag[g],96mAg[m]',labelValues:true,highlightLabel:true};
 const before=JSON.stringify(p),s=R.build(p,options,1000,700),h=R.build(p,{...options,highlightNuclide:'96mAg[m]',suppressNuclideLabels:'96mAg[m]'},1000,700);
 assert.equal(s.highlightMarks,2);assert.equal(h.highlightMarks,1);assert.equal(h.rendered,s.rendered);assert.equal(before,JSON.stringify(p));assert.ok(!h.shapes.some(x=>x.type==='text'&&x.text.includes('96mAg')));
});
test('new Sn mass propagates with opposite S2n shifts; original source and uncertainty flags retained',()=>{
 const prim=P.primitive,mm=new Map([['50,48',prim('AME:50,48',-41000,503,true,true)],['50,50',prim('AME:50,50',-57147.859,240.010)],['50,52',prim('AME:50,52',-64819.965,16.482)],['0,1',prim('AME:n',8071.31807,.00044)],['1,0',prim('AME:H',7288.97108,.00001)],['2,2',prim('AME:alpha',2424.91587,.00015)]]),get=(z,n)=>mm.get(z+','+n)||null;
 const raw='Z,N,A,nuclide,state,quantity,value,sigma,unit,input_kind,reference\n50,50,100,100Sn,g,me,-57247.859,32,keV,hypothetical,Synthetic';
 const inputs=W.massInputs(raw,(z,n)=>z===50&&n===50?'100Sn':null),r=W.massSurface({centres:[[50,48,'98Sn'],[50,50,'100Sn'],[50,52,'102Sn']],getMass:get,constants:{MEn:get(0,1),MEH:get(1,0),MEa:get(2,2)},reference:(z,n,q,b)=>b,inputs,quantity:'s2n',edition:'AME2026'});
 assert.equal(r.affected,2);assert.equal(get(50,50).v,-57147.859);
 const a=r.rows.find(x=>x.nuclide==='100Sn'),b=r.rows.find(x=>x.nuclide==='102Sn');
 assert.ok(Math.abs(a.stencil_shift-100)<1e-8&&Math.abs(b.stencil_shift+100)<1e-8);assert.ok(a.value_raw.endsWith('#')&&a.sigma_raw.endsWith('#'));assert.equal(a.delta_sigma,'');
});
test('guide coverage and standard evaluated source precedence',()=>{
 const g=JSON.parse(read('example-guides.json')),cfg=JSON.parse(read('scientific-presets.json')),m=JSON.parse(read('primary-evaluated-manifest.json'));
 assert.equal(cfg.presets.length,58);assert.equal(Object.keys(g.visual).length,21);assert.equal(Object.keys(g.modes).length,16);assert.equal(m.tables.length,19);
 for(const p of cfg.presets)assert.ok(g.scientific[p.id].hint.en&&g.scientific[p.id].hint.zh);
 for(const q of m.tables)assert.ok(q.git_blob_sha1&&q.txt_git_blob_sha1);
 for(const [id,value,sigma] of [['al22_qbeta_ame2026',-13734.798,54.027],['fe56_bea_ame2026',8790.346,.006],['u238_qa_ame2026',4269.86,2.12]])assert.deepEqual(cfg.presets.find(p=>p.id===id).expected,[value,sigma]);
});
