// From the repository root run node tests/sn_landscape.cjs [output-directory]
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),W=require('../static/js/nuclear-studio-workspace.js');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ui=fs.readFileSync('static/js/nuclear-3d-ui.js','utf8');
const lessons=require('node:vm').runInNewContext(ui.slice(ui.indexOf('const lessonGrid='),ui.indexOf('const fileTopics=['))+';lessonInputs',{W},{timeout:1000});
for(const [id,n] of Object.entries({xy:4,xyz:4,nuclear:4,weighted:4,signed:4,surface:25,gap:24,columns:4})){
 const raw=lessons[id];assert.equal(W.validate(raw).rows.length,n);
 const data=C.importTable(raw,id),keys=C.defaultPlotAxes(data.columns,data.rows.some(C.validNuclearIdentity));
 const p=C.prepare(data.rows,{keys});assert.equal(p.points.length,n);
 if(id==='xy')continue;
 const mode={signed:'heat-value',weighted:'heat-weighted',surface:'surface',gap:'wireframe',columns:'hist3d'}[id]||'scatter';
 const scene=R.build(p,{mode,plane:mode.startsWith('heat-')?'xy':'3d',histMetric:'value',bins:id==='weighted'?3:2,weightKey:data.columns.find(c=>c.label==='w')?.key,colourOptions:{method:'continuous',roundOut:true}},800,560);
 if(id==='weighted')assert(scene.bins.some(b=>b.weightedMean===1));
 if(id==='signed')assert.deepEqual(scene.colourDomain,[-3,9]);
 assert(!R.svg(scene).includes('NaN'));
}
const d=C.importTable(fs.readFileSync('static/data/examples/nudat3/AME2026_derived_d3p.csv','utf8'),'Sn');
const prep=C.prepare(d.rows,{keys:C.defaultPlotAxes(d.columns,true)});
assert.equal(prep.points.length,190);
const peak=prep.points.find(p=>p.row.N===82&&p.row.Z===50);
assert.equal(peak.raw[2],3073.91);
assert.equal(peak.ds[2].s,2.324463);
// Run the actual starter registration and click handler with a minimal control adapter.
const state={},buttons=[],noop=()=>{},source='example:AME2026_derived_d3p.csv';
const ctx={loading:false,control:{source:{options:[{value:source}]}},dataset:{selectionId:source},host:{dataset:{}},snSource:source,
 startText:{try:'Try'},snModes:{append:b=>buttons.push(b)},mk:(_,attrs)=>({...attrs,setAttribute(k,v){this[k]=v}}),
 set:(k,v)=>state[k]=v,values:()=>state.source,defaults:{camera:{}},findSource:{},enableComposite:()=>state.composite=true,
 checkTemplateWindow:noop,optionalCatalogue:noop,syncWorkspaceUI:noop,filterList:noop,cancelFileRead:noop,resetExampleSelections:noop,
 resetChainDataWindows:noop,changeSource:noop,publicationStyle:noop,syncCamera:noop,applyColourConfig:noop,syncModeControls:noop,refresh:noop,fail:e=>{throw e}};
require('node:vm').runInNewContext(ui.slice(ui.indexOf('const snButtons=[]'),ui.indexOf('starters.append(snHint')),ctx);
(async()=>{
 assert('data-start-sn' in buttons[0]);
 await buttons[0].onclick();
 assert.deepEqual([state.composite,state.mode,state.histMetric,state.sideBasis,state.sideMode,state.sharedLegend,state.palette],[true,'hist3d','value','nuclear','heat-value',true,'plasma']);
 const output=process.argv[2];
if(output)fs.mkdirSync(output,{recursive:true});
const q='Δₚ⁽³⁾',opt={mode:'hist3d',histMetric:'value',histBase:'xy',binMode:'unit',plane:'3d',equalNuclear:true,labels:['N','Z',q],units:['','','keV'],integerAxes:[true,true,false],camera:{az:ctx.camera.az,el:ctx.camera.el,zoom:1,panX:0,panY:0},title:'¹³²Sn · '+q+' · AME2026 · mixed covariance',palette:state.palette,colourKey:'c5',colourOptions:{method:'continuous',roundOut:true},magicGuides:true,magicN:true,magicZ:true,magicGuideLabels:false,highlightNuclide:'132Sn',highlightLabel:true,labelNames:true,labelValues:false,nuclideLabels:true,labelBudget:6,magicPoints:true,heatOverlay:true,font:16.8,barWidth:.86,zAspect:.70,barEdges:true,line:1.05,margin:.04};
for(const layout of ['profiles','maps','solo']){
 const phys=layout==='maps';
 const views=['nz','na','za'].map((pair,j)=>{
 const id=['xy','xz','yz'][j],axes=C.nuclearPairs[pair];
 return {id,prep:phys?C.nuclearPlane(prep,pair):prep,opt:{...opt,equalNuclear:!phys,mode:phys||!j?'heat-value':'scatter',plane:phys?'xy':id,labels:phys?[...axes,q]:opt.labels,title:phys||!j?axes.join('–')+' · '+q:q+' ('+['','N','Z'][j]+')',size:3.6,font:13.95,colourLabel:C.columnCaption(q,'keV'),pointLabelsEnabled:false}};
 });
 const scene=layout==='solo'?R.build(prep,opt,1540,960):R.compose({prep,opt},views,1540,1020,{sharedLegend:true});
 assert.equal(scene.rendered,190);assert.deepEqual(scene.colourDomain,[200,3100]);
 if(layout!=='solo')for(const l of scene.composition.layers){
  assert.equal(l.scene.rendered,190);
  assert.equal(scene.layout.composite.legendOwners[l.id],'main');
  if(l.scene.bins?.length)assert(l.scene.bins.every(b=>b.count===1&&b.colour_mapping_value===b.value));
 }
 const svg=R.svg(scene);
 assert(!svg.includes('NaN'));assert(!svg.includes('0.11111111'));
 if(output)fs.writeFileSync(path.join(output,layout+'.svg'),svg);
 console.log(layout,scene.rendered,scene.colourDomain);
}
for(const bins of ['unit','integer']){
 const scene=R.build(prep,{...opt,mode:'heat-count',plane:'xy',binMode:bins,colourOptions:{method:'equal',count:9,roundOut:true}},500,420);
 const ticks=scene.shapes.filter(x=>x.kind==='colourTick');
 assert(ticks.length&&ticks.every(t=>Number.isInteger(t.raw)));
}

})().catch(e=>{console.error(e);process.exitCode=1;});
