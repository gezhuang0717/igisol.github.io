/* Five independent replay sequences, on real checked-in examples and explicit synthetic fixtures. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),W=require('../static/js/nuclear-studio-workspace.js');
const folder=path.join(__dirname,'../static/data/examples/nudat3'),read=name=>fs.readFileSync(path.join(folder,name),'utf8');
const modes=['scatter','lines','stems','surface','wireframe','hist3d','heat-count','heat-value','heat-mean','heat-weighted','heat-median','heat-min','heat-max','heat-std','heat-sum','hist1d'];
const cases=[
 ['Literature_E2plus_NuDat3_78Ni_2019.csv',667,['N','Z','value'],320,560,-30,22],
 ['Synthetic_MRTOF_arbitrary_axes.csv',12,['laps','Initial energy [eV]','Flight time [µs]'],390,460,60,35],
 ['AME2026_derived_d5n.csv',186,['N','Z','value'],850,620,90,10],
 ['Li6_11_AMe2026_halo_charge_radii.csv',6,['N','Z','value'],1440,760,-90,40],
 ['Literature_94Ag_dVpn_ft_2026.csv',336,['N','Z','value'],960,620,25,-20]
];
const fixture='N,Z,A,nuclide,state,value,sigma,w,d5n,d5p\n50,28,78,78Ni,g,2600,33,1,1,2\n48,28,76,76Ni,g,-91652.8,20,2,0,3\n49,28,77,77Ni,g,0,0,3,-2#,\n51,29,80,80Cu,g,199320,?,4,,5\n52,30,82,82Zn,m,-10000,5,-1,2,6\n50,28,78,78mNi,m,2700,40,0,3,7\n53,30,83,83Zn,g,,2,1,,';
const key=(d,label)=>d.columns.find(c=>c.label===label)?.key;
const total=bins=>bins.reduce((s,b)=>s+b.count,0);
const finiteScene=s=>assert.ok(!/\b(?:NaN|Infinity|undefined)\b/.test(R.svg(s)),'nonfinite vector geometry');
function matrix(d,names,w,h,az,el){
 const k=names.map(n=>key(d,n));assert.ok(k.every(Boolean),'required physical axes');
 const p=C.prepare(d.rows,{keys:k}),before=JSON.stringify(d.rows);
 assert.equal(p.points.length,d.rows.filter(r=>k.every(x=>C.finite(C.field(r,x)?.v))).length);
 assert.ok(p.points.length>0);
 const nuclear=names[0]==='N'&&names[1]==='Z';
 const views=nuclear?['nz','na','za'].map(pair=>[C.nuclearPlane(p,pair),[...C.nuclearPairs[pair],names[2]]]):
 [[p,names],[C.reorderPrepared(p,[1,2,0]),[names[1],names[2],names[0]]],[C.reorderPrepared(p,[2,0,1]),[names[2],names[0],names[1]]]];
 for(const [q,labels] of views)for(const mode of modes){
  const options={mode,plane:mode.startsWith('heat-')?'xy':mode==='hist1d'?'xy':'3d',histMetric:'value',labels,integerAxes:labels.map(n=>['N','Z','A'].includes(n)),binMode:nuclear?'unit':'uniform',equalNuclear:nuclear,legend:true,camera:{az,el,zoom:1},weightKey:key(d,'w')||'',magicGuides:nuclear,magicGuideLabels:true,highlightNuclide:'78Ni',labelValues:true,autoLabelDensity:true,nuclideLabels:false};
  const s=R.build(q,options,w,h);finiteScene(s);
  if(s.bins.length)assert.equal(total(s.bins),q.points.length,mode+' count');
  else assert.equal(s.rendered,q.points.length,mode+' rendered cohort');
  assert.ok(s.shapes.filter(a=>a.type==='text'&&a.integer).every(a=>Number.isInteger(a.raw)));
  if(!nuclear&&['surface','wireframe'].includes(mode))assert.ok(!s.shapes.some(a=>a.kind==='surfaceFace'));
  if(mode==='scatter'){const a=R.build(q,{...options,plane:'xy',errorMode:'all'},w,h);finiteScene(a);assert.equal(a.rendered,q.points.length);}
 }
 assert.equal(JSON.stringify(d.rows),before,'source is immutable');
}
for(const [i,[file,n,names,w,h,az,el]] of cases.entries())test('Five-pass plot/source sequence '+(i+1)+' '+file,()=>{
 const f=C.importTable(fixture),original=JSON.stringify(f.rows),d=C.importTable(read(file),file);
 assert.equal(d.rows.length,n);matrix(d,names,w,h,az,el);
 // Source A -> filter -> alternate source B -> restore A. Raw input is immutable.
 const fk=key(f,'d5n'),v=key(f,'value'),p=C.scientificCohort(f.rows,{pairingKeys:[fk]});
 assert.equal(p.rows.length,5);const both=C.scientificCohort(f.rows,{pairingKeys:[fk,key(f,'d5p')]});assert.equal(both.rows.length,4);
 const clean=C.scientificCohort(f.rows,{quality:'known_sigma',qualityKey:v,gates:[C.numericGate(v,'','100','sigma')]});
 assert.equal(clean.rows.length,5);
 const restored=C.prepare(f.rows,{keys:[key(f,'N'),key(f,'Z'),v]});
 assert.equal(restored.points.length,6);assert.equal(JSON.stringify(f.rows),original);
 const s=R.build(restored,{mode:'hist3d',histMetric:'value',labels:['N','Z','Mass excess'],integerAxes:[true,true,false],binMode:'unit',camera:{az:-30,el:22,zoom:1},wallPlanes:['xy','xz','yz'],wallForeground:{xy:true},highlightNuclide:'76Ni',labelValues:true,magicGuides:true},850,620);
 assert.equal(total(s.bins),6);assert.ok(s.bins.some(b=>b.count===2&&b.height===null));assert.ok(s.bins.some(b=>b.height===0));
 const z=s.shapes.filter(a=>a.kind==='axisTick'&&a.axis==='height').map(a=>a.raw);assert.ok(z.some(x=>x<0)&&z.some(x=>x>0)&&z.includes(0),'signed vertical scale');
 assert.ok(s.shapes.findLastIndex(a=>a.kind==='highlight')>s.shapes.findLastIndex(a=>a.kind==='wallPoint'),'highlight above foreground walls');
 const xy=C.prepareXY(f.rows,{xKey:key(f,'N'),quantity:v});const line=R.buildChain(xy,{labelValues:true},w,h);finiteScene(line);assert.equal(line.rendered,6);
 for(const [type,fixed] of [['isotope',28],['isotone',50],['isobar',78],['nz',null]]){
  const a=C.prepareChain(f.rows,{type,fixed,quantity:v});const b=R.buildChain(a,{},w,h);finiteScene(b);assert.equal(b.rendered,a.points.length);
 }
 const layout=R.compositeLayout(320,560,['xy','xz','yz']);assert.ok(layout.boxes.main.h<560);
 assert.equal(R.compositeLayout(320,560,['xy'],{positions:{main:{heightFactor:1}}}).boxes.main.h,560);
});
test('Explicit homogeneous quantity, signed tick edge cases and physical zero coordinate',()=>{
 for(const id of ['d3n','d3p','d5n','d5p']){
  const d=C.importTable('Z,N,value,quantity\n28,50,0,'+id+'\n28,51,-1,'+id);
  assert.equal(d.pairingQuantity,id);assert.equal(C.physicalColumn(d.columns,id,d.pairingQuantity),key(d,'value'));
  assert.ok(!C.importTable('Z,N,value,quantity\n28,50,0,'+id+'\n28,51,-1,other').pairingQuantity);
 }
 for(const domain of [[-91652.8,199320],[-.001,9000],[-9000,.001],[-3,5]])for(const count of [3,6,9]){
  const t=C.axisTicks(domain,'linear',false,count).map(x=>x.raw);assert.ok(t.some(x=>x<0)&&t.some(x=>x>0)&&t.includes(0));assert.ok(t.every(x=>x>=domain[0]&&x<=domain[1]));
 }
 const d=C.importTable('N,Z,value\n0,1,1\n0,2,2'),p=C.prepare(d.rows,{keys:['c0','c1','c2']});
 for(const plane of ['3d','xy','xz']){const s=R.build(p,{mode:'scatter',plane,labels:['N','Z','value'],integerAxes:[true,true,false]},850,620);assert.ok(s.shapes.filter(x=>x.kind==='axisTick'&&x.axis===0).every(x=>x.raw>=0));}
 const big=Array.from({length:160000},(_,i)=>[i%400,Math.floor(i/400),i%31-15]),P=R.fittedProjection([[0,399],[0,399],[-15,15]],{az:-30,el:22,zoom:1},{x:0,y:0,w:800,h:600},'3d',undefined,false,big);assert.ok(Number.isFinite(P(big.at(-1)).x));
});
test('Complete catalogue source census: all declared example files and exact row counts',()=>{
 const t=C.readTable(read('catalogue.csv')),seen=new Set();const snapshots=t.rows.filter(r=>/^Paper_view_\d+\.csv$/.test(r[0]));
 assert.equal(t.rows.length,125);
 assert.equal(t.rows.length-snapshots.length,102);
 assert.deepEqual(snapshots.sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true})).map(r=>[r[0],Number(r[6])]),[2151,2136,1992,326,425,130,2040,1943,1773,2155,1963,1972,1972,1972,2155,2155,2155,2154,2538,1191,1137,563,348].map((n,i)=>['Paper_view_'+(i+1)+'.csv',n]));
 assert.equal(t.rows.filter(r=>r[0].startsWith('Tutorial_RN')).length,2);
 for(const row of t.rows){const [name,,,,,,count]=row;assert.ok(!seen.has(name),name);seen.add(name);const source=C.readTable(read(name));assert.equal(source.rows.length,Number(count),name);}
});

test('Cartesian imports preserve X/Y/Z axes, weighted bins and decimal Z coordinates',()=>{
 const raw='X,Y,Z,w,comment\n0,0,-2,1,synthetic\n0,0,2,3,synthetic\n1,1,4,-1,negative\n2,2,6,,missing';
 const d=C.importTable(raw),nuclear=d.rows.some(C.validNuclearIdentity),keys=C.defaultPlotAxes(d.columns,nuclear);
 assert.equal(nuclear,false);assert.deepEqual(keys,['c0','c1','c2']);
 assert.equal(C.plotIntegerColumn('c2','Z',nuclear),false);
 const p=C.prepare(d.rows,{keys}),o={mode:'heat-weighted',plane:'xy',labels:['X','Y','Z'],binMode:'uniform'};
 for(let pass=0;pass<5;pass++)for(const [weightKey,expected] of [['c3',1],['',0]]){
  const scene=R.build(p,{...o,weightKey},850,620);assert.equal(total(scene.bins),4);
  const target=scene.bins.find(b=>b.count===2);assert.ok(target);assert.equal(target.weightedMean,expected);
  assert.equal(target.weightCount,2);finiteScene(scene);
 }
 const frac=C.importTable('X [eV],Y [us],Z [fm]\n1,2,-0.5\n2,3,0.125');
 assert.deepEqual(C.defaultPlotAxes(frac.columns,frac.rows.some(C.validNuclearIdentity)),['c0','c1','c2']);
 const q=C.prepare(frac.rows,{keys:['c0','c1','c2']});
 const s=R.build(q,{mode:'scatter',plane:'xz',labels:['X','Y','Z']},850,620);
 assert.ok(s.shapes.filter(a=>a.kind==='axisTick'&&a.axis===2).some(a=>!Number.isInteger(a.raw)));
 assert.ok(s.shapes.filter(a=>a.kind==='axisTick'&&a.axis===2).some(a=>a.raw<0));
 const n=C.importTable('Z,N,A,value,sigma\n50,50,100,1,0.1\n50,51,101,2,0.2');
 assert.deepEqual(C.defaultPlotAxes(n.columns,n.rows.some(C.validNuclearIdentity)),['c1','c0','c3']);
 assert.equal(C.plotIntegerColumn('c0','Z',true),true);
 assert.deepEqual(C.defaultPlotAxes([{key:'N',label:'N'},{key:'Z',label:'Z'},{key:'A',label:'A'},{key:'me',label:'Mass excess'}],true),['N','Z','me']);
 assert.deepEqual(C.defaultPlotAxes(C.importTable('Time [us],Time [us]_sigma,Signal [mV],Signal [mV]_sigma\n1,0.1,2,0.2').columns,false),['c0','c2','c2']);
});

test('Iteration 1: padded plots do not invent a negative sign; real signed errors remain visible',()=>{
 const d=C.importTable(read('Li6_11_AMe2026_halo_charge_radii.csv')),k=n=>d.columns.find(c=>c.label===n).key;
 const p=C.prepare(d.rows,{keys:[k('A'),k('Z'),k('value')]}),o={mode:'scatter',plane:'xz',labels:['A','Z','S₂ₙ'],units:['','','keV'],integerAxes:[true,true,false],errorMode:'z',legend:false};
 for(const width of [320,390,850,1440]){
  const s=R.build(p,o,width,420),ticks=s.shapes.filter(a=>a.kind==='axisTick'&&a.axis===2);
  assert.ok(ticks.length>0&&ticks.every(t=>t.raw>=0));assert.equal(s.rendered,6);finiteScene(s);
 }
 const q=C.importTable('X,Y,Z,Z_sigma\n0,1,0.1,0.5\n1,2,2,0.1'),p2=C.prepare(q.rows,{keys:['c0','c1','c2']});
 const s=R.build(p2,{mode:'scatter',plane:'xz',labels:['X','Y','Z'],errorMode:'z'},850,620);
 assert.ok(s.shapes.some(a=>a.kind==='axisTick'&&a.axis===2&&a.raw<0));assert.equal(s.errorBars,2);
 const a=C.importTable('X,Y,Y_sigma\n1,0.01,0.001\n2,10,0.1'),xy=C.prepareXY(a.rows,{xKey:'c0',quantity:'c1'});
 const chain=R.buildChain(xy,{},390,460);assert.ok(chain.shapes.filter(a=>a.kind==='axisTick'&&a.axis==='y').every(t=>Number(t.text)>=0));finiteScene(chain);
});

test('Iteration 2: repeated coordinates interrupt line segments without choosing a measurement',()=>{
 const d=C.importTable('Z,N,A,state,source,measurement_id,value\n50,50,100,g,AME,a,1\n50,51,101,g,AME,b,2\n50,51,101,g,AME,c,9\n50,52,102,g,AME,d,3\n50,53,103,g,AME,e,4\n50,55,105,g,AME,f,5\n50,51,101,m,AME,g,8\n50,52,102,m,AME,h,9');
 const p=C.prepare(d.rows,{keys:['c1','c0','c6']}),before=JSON.stringify(p.points);
 const links=(points,adjacent)=>C.segments(points,'Z','N',adjacent).map(a=>a.map(x=>x.row.id).join('-')).sort();
 for(const points of [p.points,p.points.slice().reverse(),p.points.slice(3).concat(p.points.slice(0,3))]){
  assert.deepEqual(links(points,true),['d-e','g-h']);assert.deepEqual(links(points,false),['d-e','e-f','g-h']);
 }
 assert.equal(JSON.stringify(p.points),before);assert.equal(p.points.length,8);
 finiteScene(R.build(p,{mode:'lines',plane:'3d',labels:['N','Z','value']},850,620));
});

test('Iteration 3: single-cell and histogram identity survives repeated measurement IDs',()=>{
 const d=C.importTable('Z,N,A,nuclide,state,measurement_id,value,sigma\n50,50,100,100Sn,g,reused,10,0.1\n50,51,101,101Sn,g,reused,20#,0.2\n51,52,103,103Sb,g,other,30,0.3');
 const p=C.prepare(d.rows,{keys:['c1','c0','c6']}),before=JSON.stringify(p);
 const options={labels:['N','Z','value'],integerAxes:[true,true,false],binMode:'unit',highlightNuclide:'101Sn',labelValues:true,highlightLabel:true};
 for(const mode of ['hist3d','heat-value','hist1d']){
  const s=R.build(p,{...options,mode,plane:mode==='hist3d'?'3d':'xy',histMetric:'value',histAxis:2},850,620);
  assert.equal(s.bins.reduce((n,b)=>n+b.count,0),3);
  const a=s.picks.find(x=>x.bin?.single_point_index===1);assert.ok(a);assert.equal(a.sourceRow.label,'101Sn');assert.equal(a.sourceRow.id,'reused');
  if(mode==='hist3d'){assert.equal(s.highlightMarks,1);assert.equal(a.bin.height_sigma,0.2);}
  finiteScene(s);
 }
 assert.equal(JSON.stringify(p),before);
 const repeated=C.importTable('X,Y,Z\n0,0,1\n0,0,2\n1,1,3'),q=C.prepare(repeated.rows,{keys:['c0','c1','c2']});
 const s=R.build(q,{mode:'heat-value',plane:'xy',labels:['X','Y','Z']},850,620),cell=s.picks.find(x=>x.bin.count===2);
 assert.equal(cell.bin.single_point_index,null);assert.equal(cell.sourceRow,null);assert.equal(cell.bin.value,null);
});

test('Iteration 4: row update rejects identity and unit changes instead of silently ignoring them',()=>{
 const raw='Z,N,A,nuclide,state,value,sigma,unit\n50,50,100,100Sn,g,1.00,0.10,MeV\n50,51,101,101Sn,g,2,0.2,MeV';
 const row={nuclide:'100Sn',state:'g',value:'8.5',sigma:'',kind:'hypothetical'};
 for(const bad of [{Z:51},{N:51},{unit:'keV'},{Z:'invalid'}])assert.throws(()=>W.edit(raw,{...row,...bad}),/identity|unit/);
 const t=W.parse(W.edit(raw,{...row,Z:50,N:50,unit:'MeV'})),a=t.rows[0];
 assert.equal(a.value,'8.5');assert.equal(a.sigma,'');assert.equal(a.unit,'MeV');assert.equal(a.baseline_value,'1.00');assert.equal(a.baseline_sigma,'0.10');
 assert.equal(a.Z,'50');assert.equal(a.N,'50');assert.equal(W.parse(raw).rows[0].value,'1.00');
});

test('Iteration 5: generic paired uncertainties reject invalid values while retaining zero and missing sigma',()=>{
 const bad=['X,Y,Y_sigma\n1,2,-0.1','X,Y,Y_uncertainty\n1,2,invalid','X,Y [mV],Y [mV]_sigma\n1,2 ± 0.1,0.2','X,Signal,Signal_SIGMA\n1,2,-1'];
 for(const raw of bad)assert.throws(()=>W.normalizeInput(raw),/Invalid paired uncertainty/);
 const raw='X,Y,Y_sigma\n1,2,0\n2,3,?\n3,4,0.2#\n4,5,';
 const t=W.normalizeInput(raw),d=C.importTable(t.text),key=d.columns.find(c=>c.label==='Y').key;
 assert.equal(t.rows,4);assert.deepEqual(d.rows.map(r=>C.field(r,key).s),[0,null,0.2,null]);assert.equal(C.field(d.rows[2],key).sigmaEstimated,true);
 assert.equal(t.text,raw);assert.equal(d.rows.length,4);
});


test('Follow-up 1: 3D error endpoints participate in projection fit at five rotations',()=>{
 const d=C.importTable('X,Y,Z,Z_sigma\n1,1,2,20\n2,2,4,0.1'),p=C.prepare(d.rows,{keys:['c0','c1','c2']}),before=JSON.stringify(p);
 for(const az of [-90,-30,0,45,90]){
  const o={mode:'scatter',plane:'3d',labels:['X','Y','Z'],errorMode:'z',camera:{az,el:22,zoom:1}},s=R.build(p,o,850,620);
  assert.equal(s.errorBars,2);assert.equal(s.rendered,2);
  assert.ok(s.layout.displayDomains[2][0]<=-18&&s.layout.displayDomains[2][1]>=22);
  const b=s.layout.projectedBounds,f=s.layout.inner;
  assert.ok(b.x0>=f.x-1e-6&&b.x1<=f.x+f.w+1e-6&&b.y0>=f.y-1e-6&&b.y1<=f.y+f.h+1e-6);
  finiteScene(s);
 }assert.equal(JSON.stringify(p),before);
});
test('Follow-up 2: compact mobile annotations preserve highlight and exact source cohort',()=>{
 const d=C.importTable('N,Z,A,nuclide,state,value,sigma\n50,28,78,78Ni,g,2600,33\n48,28,76,76Ni,g,1000,20\n52,30,82,82Zn,g,1200,10\n54,32,86,86Ge,g,1100,12\n56,34,90,90Se,g,900,8');
 const p=C.prepare(d.rows,{keys:['c0','c1','c5']}),before=JSON.stringify(p);
 for(const pair of ['nz','na','za']){
  const q=C.nuclearPlane(p,pair),o={mode:'heat-value',plane:'xy',labels:[...C.nuclearPairs[pair],'Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,nuclideLabels:true,labelValues:true,autoLabelDensity:true,highlightNuclide:'78Ni',labelBudget:18};
  const s=R.build(q,o,320,560),normal=R.build(q,{...o,autoLabelDensity:false},320,560);
  assert.equal(s.ordinaryLabelBudget,2);assert.ok(s.shapes.filter(x=>x.kind==='nuclideLabel').every(x=>!x.withValue));
  assert.ok(s.shapes.some(x=>x.kind==='highlight'&&x.withValue&&x.text.includes('2600')&&x.text.includes('33')));
  assert.deepEqual(s.bins,normal.bins);finiteScene(s);
 }assert.equal(JSON.stringify(p),before);
});
test('Follow-up 3: highlighted endpoint chain label is not lost at the right boundary',()=>{
 const d=C.importTable('Z,N,A,nuclide,state,value,sigma\n3,5,8,8Li,g,8,0.1\n3,6,9,9Li,g,6,0.2\n3,8,11,11Li,g,1,0.1'),p=C.prepareChain(d.rows,{type:'isotope',fixed:3,quantity:'c5'}),before=JSON.stringify(p);
 for(const w of [320,390,850,1440]){
  const s=R.buildChain(p,{highlight:'11Li',labelNames:true,labelValues:true,labelBudget:1},w,460),label=s.shapes.find(x=>x.kind==='chainLabel');
  assert.ok(label&&label.highlight&&label.text.includes('11Li'));assert.equal(s.pointLabels,1);
  assert.ok(label.bounds.x0>=s.layout.frame.x&&label.bounds.x1<=s.layout.frame.x+s.layout.frame.w);finiteScene(s);
 }assert.equal(JSON.stringify(p),before);
});
test('Follow-up 4: narrow numeric colour bar keeps both exact range endpoints',()=>{
 const d=C.importTable('X,Y,Colour\n1,2,-123456789\n2,3,100000000\n3,4,123456789'),p=C.prepareXY(d.rows,{xKey:'c0',quantity:'c1',colourKey:'c2'});
 for(const w of [320,390,850,1440]){
  const s=R.buildChain(p,{colourBar:true,colourLabel:'Colour'},w,460),labels=s.shapes.filter(x=>x.kind==='colourTick');
  assert.ok(labels.some(x=>x.raw===s.colourBar.domain[0]));assert.ok(labels.some(x=>x.raw===s.colourBar.domain[1]));
  for(const x of labels)assert.ok(x.bounds.x0>=0&&x.bounds.x1<=w);finiteScene(s);
 }
});


test('Screenshot follow-up 1: actual uncertainty strokes above axis strokes, exact endpoints',()=>{
 const d=C.importTable('X,Y,Z,Z_sigma\n1,1,2,20\n2,2,4,0.1'),p=C.prepare(d.rows,{keys:['c0','c1','c2']}),before=JSON.stringify(p);
 for(const az of [-90,-30,0,45,90]){
  const s=R.build(p,{mode:'scatter',plane:'3d',labels:['X','Y','Z'],errorMode:'z',camera:{az,el:22,zoom:1}},850,620),err=s.shapes.filter(x=>x.kind==='uncertaintyInterval');
  assert.equal(err.length,2);assert.equal(s.errorBars,2);assert.ok(err.some(x=>x.lowerRaw===-18&&x.upperRaw===22));
  assert.equal(s.shapes.filter(x=>x.kind==='uncertaintyCap').length,4);
  const a=s.shapes.findLastIndex(x=>x.kind==='exteriorAxisLine');
  assert.ok(a>=0&&s.shapes.findIndex(x=>x.kind==='uncertaintyOutline')>a);
  assert.ok(s.shapes.findLastIndex(x=>x.kind==='uncertaintyInterval')<s.shapes.findIndex(x=>x.type==='circle'&&x.rowId));
  finiteScene(s);
 }assert.equal(JSON.stringify(p),before);
});
test('Screenshot follow-up 2: axial view does not fabricate a visible uncertainty length',()=>{
 const d=C.importTable('X,Y,Z,Z_sigma\n1,1,2,20\n2,2,4,0.1'),p=C.prepare(d.rows,{keys:['c0','c1','c2']});
 const s=R.build(p,{mode:'scatter',plane:'3d',labels:['X','Y','Z'],errorMode:'z',camera:{az:25,el:90,zoom:1}},850,620);
 assert.equal(s.errorBars,2);assert.equal(s.foreshortenedErrors,2);
 assert.equal(s.shapes.filter(x=>x.kind==='uncertaintyInterval').length,0);
 assert.equal(s.shapes.filter(x=>x.kind==='uncertaintyForeshortened').length,2);
 assert.ok(s.note.includes('foreshortened'));finiteScene(s);
});
test('Screenshot follow-up 3: printed colour limits and class boundaries match numerical values',()=>{
 const d=C.importTable('X,Y,Colour\n1,2,-123456789\n2,3,100000000\n3,4,123456789'),p=C.prepareXY(d.rows,{xKey:'c0',quantity:'c1',colourKey:'c2'});
 for(const w of [320,390,850,1440]){
  const s=R.buildChain(p,{colourBar:true,colourLabel:'Colour'},w,460),labels=s.shapes.filter(x=>x.kind==='colourTick');
  for(const endpoint of s.colourBar.domain)assert.ok(labels.some(x=>x.raw===endpoint&&x.text===String(endpoint)));
  const bar=R.standaloneColourBar(s.colourBar,true);
  for(const endpoint of s.colourBar.domain)assert.ok(bar.ticks.some(x=>x.raw===endpoint&&x.label===String(endpoint)));
  const table=R.colourBarTable(s.colourBar);assert.equal(table.rows.length,257);finiteScene(s);
 }
 const q=C.prepare(d.rows,{keys:['c0','c1','c2']}),map=C.colourMapping([-123456789,123456789],{method:'manual',edges:[-12345678.912345,12345678.912345]});
 const s=R.build(q,{colourMap:map}),bar=R.standaloneColourBar(s.colourBar);
 assert.deepEqual(bar.ticks.map(t=>t.label),map.edges.map(String));finiteScene(s);
});
test('Screenshot follow-up 4: independent chain axis text has no collisions',()=>{
 const d=C.importTable('X,Y\n10000000.1,10000000.1\n10000010.1,10000010.1\n10000020.1,10000020.1'),p=C.prepareXY(d.rows,{xKey:'c0',quantity:'c1'});
 for(const w of [320,390,850,1440]){
  const s=R.buildChain(p,{font:20},w,460),no=R.buildChain(p,{font:20,tickLabels:false},w,460);
  for(const axis of ['x','y']){
   const labels=s.shapes.filter(x=>x.kind==='axisTick'&&x.axis===axis);
   assert.ok(labels.length>0);
   for(const a of labels){assert.ok(a.bounds.x0>=2&&a.bounds.x1<=w-2);for(const b of labels)if(a!==b)assert.ok(a.bounds.x1<=b.bounds.x0||a.bounds.x0>=b.bounds.x1||a.bounds.y1<=b.bounds.y0||a.bounds.y0>=b.bounds.y1);}
  }
  assert.equal(no.shapes.filter(x=>x.kind==='axisTick').length,0);assert.deepEqual(no.domains,s.domains);finiteScene(s);
 }
});
test('Screenshot follow-up 5: automatic mobile stacks preserve native font width and manual positions',()=>{
 const d=C.importTable('N,Z,A,nuclide,state,value,sigma\n50,28,78,78Ni,g,2600,33\n48,28,76,76Ni,g,1000,20\n52,30,82,82Zn,g,1200,10\n54,32,86,86Ge,g,1100,12'),p=C.prepare(d.rows,{keys:['c0','c1','c5']}),before=JSON.stringify(p);
 const o={mode:'hist3d',plane:'3d',histMetric:'value',labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,magicGuides:true,highlightNuclide:'78Ni',symbolLegend:true};
 const main={prep:p,opt:o},views=['nz','na','za'].map((pair,i)=>({id:['xy','xz','yz'][i],prep:C.nuclearPlane(p,pair),opt:{...o,mode:'heat-value',plane:'xy',labels:[...C.nuclearPairs[pair],'Energy'],autoLabelDensity:true,nuclideLabels:true,labelValues:true}}));
 for(const w of [320,390]){
  const s=R.compose(main,views,w,560,{sharedLegend:true,positions:{main:{widthFactor:1,heightFactor:1,scale:1,dx:0,dy:0}}}),f=s.layout.composite.frames;
  assert.equal(f.length,4);assert.ok(f.every(x=>x.scale>.99&&x.w>=w-16.01&&x.rendered===4));assert.ok(f.every(x=>x.y+x.h<=s.height));
  assert.ok(f.every((x,i)=>i===0||x.y>=f[i-1].y+f[i-1].h+7.99));assert.deepEqual(s.bins,R.build(p,o,w,560).bins);
  const manual=R.compose(main,views,w,560,{positions:{main:{scale:.75}}});
  assert.ok(manual.layout.composite.frames[0].scale<.9);
  finiteScene(s);
 }assert.equal(JSON.stringify(p),before);
});


test('WebKit correction 1: observer deliveries defer and coalesce resize writes',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclide-chart.js'),'utf8'),start=src.indexOf('  let chartResizeFrame=null;'),end=src.indexOf('  const chartResizeObserver=new ResizeObserver(onChartResize);',start);
 assert.ok(start>=0&&end>start);const frames=[],a={},b={};let writes=0;
 const api=new Function('requestAnimationFrame','resize',src.slice(start,end)+'\nreturn {queueChartResize,onChartResize};')(fn=>{frames.push(fn);return frames.length},()=>writes++);
 const entry=(target,width,height)=>({target,contentRect:{width,height}});
 api.onChartResize([entry(a,390,300),entry(b,390,250)]);api.onChartResize([entry(a,390,500)]);api.queueChartResize();
 assert.equal(writes,0);assert.equal(frames.length,1);frames.shift()();assert.equal(writes,1);
 api.onChartResize([entry(a,390,800),entry(b,390,1000)]);assert.equal(frames.length,0);
 api.onChartResize([entry(a,850,500),entry(b,850,500)]);assert.equal(frames.length,1);frames.shift()();assert.equal(writes,2);
 api.onChartResize([entry(a,0,0)]);frames.shift()();api.onChartResize([entry(a,850,500)]);assert.equal(frames.length,1);frames.shift()();assert.equal(writes,4);
});
test('WebKit correction 2: unchanged canvas geometry does not reset its buffer',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclide-chart.js'),'utf8'),start=src.indexOf('const sizeCanvas = (c, w, h) => {'),end=src.indexOf('\n  };',start)+5;
 assert.ok(start>=0&&end>start);let writes=0;const state={width:0,height:0},style={aspectRatio:''};
 const c={style};for(const key of ['width','height'])Object.defineProperty(c,key,{get:()=>state[key],set:v=>{writes++;state[key]=v}});
 const resize=new Function('DPR',src.slice(start,end)+'\nreturn sizeCanvas;')(()=>2);
 resize(c,390,300);assert.equal(writes,2);assert.equal(c.width,780);assert.equal(c.height,600);assert.equal(c.style.aspectRatio,'390 / 300');
 resize(c,390,300);assert.equal(writes,2);resize(c,850,300);assert.equal(writes,3);assert.equal(c._cw,850);
});
test('WebKit correction 3: download lease retains exact bytes and avoids normal layout',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../static/js/zg-export.js'),'utf8'),start=src.indexOf('  const save = (blob, name) => {'),end=src.indexOf('\n  };',start)+5;
 assert.ok(start>=0&&end>start);class BlobMock{constructor(parts){this.parts=parts;this.size=parts.join('').length;}}
 const calls=[],timers=[],anchor={style:{},click(){calls.push('click')},remove(){calls.push('remove')}};
 const document={createElement:()=>anchor,body:{appendChild:x=>calls.push(x===anchor?'append':'unexpected')}},URL={createObjectURL:b=>{assert.equal(b.parts.join(''),'X,Y\n1,2');return 'blob:exact';},revokeObjectURL:u=>calls.push(u)};
 const save=new Function('document','URL','Blob','setTimeout',src.slice(start,end)+'\nreturn save;')(document,URL,BlobMock,(fn,ms)=>timers.push({fn,ms}));
 const blob=new BlobMock(['X,Y\n1,2']);save(blob,'table.csv');assert.deepEqual(calls,['append','click']);assert.equal(anchor.download,'table.csv');assert.ok(anchor.style.cssText.includes('position:fixed'));assert.equal(timers[0].ms,30000);timers.shift().fn();assert.deepEqual(calls,['append','click','blob:exact','remove']);
 assert.throws(()=>save(new BlobMock(['']),'empty.csv'),/empty file/);
 anchor.click=()=>{throw Error('browser rejected')};assert.throws(()=>save(blob,'table.csv'),/browser rejected/);assert.equal(calls.at(-1),'remove');assert.equal(timers.length,0);
});
test('WebKit correction 4: mass draft control state distinguishes pending, invalid and usable tables',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8'),start=src.indexOf('let massEpoch=0,massReading=false'),end=src.indexOf('massText.addEventListener(',start);
 assert.ok(start>=0&&end>start);const massText={value:''},massFile={value:''},massStatus={textContent:''},buttons=Object.fromEntries(['save-mass-csv','save-mass-txt','recalculate-mass-inputs'].map(k=>[k,{disabled:false}]));
 const massEditor={dataset:{},querySelector:s=>buttons[s.split('"')[1]]};
 const api=new Function('W','massText','massFile','massStatus','massEditor','words','loading',src.slice(start,end)+'\nreturn {syncMassDraft,setMassDraft,setReading:v=>{massReading=v;syncMassDraft();}};')(W,massText,massFile,massStatus,massEditor,x=>x,false);
 api.syncMassDraft();assert.equal(massEditor.dataset.massDraftState,'empty');assert.ok(Object.values(buttons).every(b=>b.disabled));
 api.setMassDraft(W.inputExamples.masses,'template');assert.equal(massEditor.dataset.massDraftState,'draft');assert.equal(massEditor.dataset.massDraftRows,'1');assert.ok(Object.values(buttons).every(b=>!b.disabled));
 api.setReading(true);assert.equal(massEditor.dataset.massDraftState,'reading');assert.ok(Object.values(buttons).every(b=>b.disabled));
 api.setMassDraft('X,Y\n1,2','');assert.equal(massEditor.dataset.massDraftState,'invalid');assert.ok(Object.values(buttons).every(b=>b.disabled));
 api.setMassDraft(W.inputExamples.masses,'restored');assert.equal(massStatus.textContent,'restored');assert.equal(massText.value,W.inputExamples.masses);
});


test('WebKit correction 5: obsolete mass file reads cannot replace newer manual drafts',async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8'),start=src.indexOf('let massEpoch=0,massReading=false'),end=src.indexOf("button('mass-demo-100sn'",start);
 assert.ok(start>=0&&end>start);
 let onInput,readA,readB;const messages=[],massText={value:'',addEventListener:(type,fn)=>{assert.equal(type,'input');onInput=fn}},massFile={value:'',files:[]},massStatus={textContent:''},buttons=Object.fromEntries(['save-mass-csv','save-mass-txt','recalculate-mass-inputs'].map(k=>[k,{disabled:false}]));
 const massEditor={dataset:{},querySelector:s=>buttons[s.split('"')[1]]};
 const api=new Function('W','massText','massFile','massStatus','massEditor','words','loading','clearActionError','actionError',src.slice(start,end)+'\nreturn {syncMassDraft,setMassDraft};')(W,massText,massFile,massStatus,massEditor,x=>x,false,()=>{},e=>messages.push(String(e.message||e)));
 const first=W.inputExamples.masses,second=first.replace('-57247.859','-57147.859'),third=first.replace('-57247.859','-57047.859');
 api.setMassDraft(first);
 const bytes=s=>new TextEncoder().encode(s).buffer;
 massFile.files=[{name:'old.csv',size:100,arrayBuffer:()=>new Promise(resolve=>{readA=resolve})}];
 const pending=massFile.onchange();assert.equal(massEditor.dataset.massDraftState,'reading');assert.ok(buttons['save-mass-csv'].disabled);
 massText.value=second;onInput();assert.equal(massEditor.dataset.massDraftState,'draft');assert.ok(!buttons['save-mass-csv'].disabled);
 readA(bytes(first));await pending;assert.equal(massText.value,second);
 massFile.files=[{name:'slow.csv',size:100,arrayBuffer:()=>new Promise(resolve=>{readB=resolve})}];
 const slow=massFile.onchange();
 massFile.files=[{name:'new.csv',size:100,arrayBuffer:async()=>bytes(third)}];await massFile.onchange();assert.equal(massText.value,third);
 readB(bytes(first));await slow;assert.equal(massText.value,third);assert.equal(massEditor.dataset.massDraftRows,'1');
 massFile.files=[{name:'invalid.csv',size:100,arrayBuffer:async()=>bytes('X,Y\n1,2')}];await massFile.onchange();
 assert.equal(massText.value,third);assert.equal(massEditor.dataset.massDraftState,'draft');assert.ok(!buttons['save-mass-csv'].disabled);assert.ok(messages.some(x=>x.includes('Mass draft requires')));
});
