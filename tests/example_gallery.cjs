// Run from the repository root with Node. Optional CSV directory and presets file.
const fs=require('fs'),assert=require('node:assert/strict'),C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),M=require('../static/js/mass-surface.js');
const dir=process.argv[2]||'static/data/examples/nudat3';
const presets=JSON.parse(fs.readFileSync(process.argv[3]||dir+'/scientific-presets.json'));
const ui=fs.readFileSync('static/js/nuclear-3d-ui.js','utf8');
const extra=JSON.parse(ui.match(/\.slice\(0,1\),\.\.\.(\[.*?\]),\.\.\.data.presets.slice\(1\)/)[1]);
const files=fs.readFileSync(dir+'/catalogue.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')[0]);
const visuals=[...ui.matchAll(/^ \['([^']+)','([^']+\.csv)','[^'\n]*','([^']+)','([^']+)','([^']+)','([^']*)'\]/gm)].map(([,id,file,mode,parity,palette,target])=>({
 id,file,mode,parity,palette,target,zscale:id==='half'?'log':'linear',...(id.startsWith('e2')&&id!=='e2'?{N:[26,64],Z:[18,42]}:{})
}));
let passed=0,failed=0;
for(const r of M.manuscriptExamples){
 const w=M.exampleWindow(r);
 assert(w.fixed.includes(r[w.fixedAxis.toLowerCase()]));
 assert.deepEqual(w.variable,r[r.axis]);
 assert(M.fitsExample(r,{enabled:true,nMin:r.N[0],zMax:r.Z[1]}));
 assert(!M.fitsExample(r,{enabled:true,nMin:r.N[0]+1}));
 assert(!M.fitsExample(r,{enabled:true,zMax:r.Z[1]-1}));
}
for(const p of [...files.map(file=>({file})),...(presets.presets||presets),...extra,...JSON.parse(fs.readFileSync(dir+'/paper-presets.json')).presets,...visuals]){
 try{
 const read=f=>C.importTable(fs.readFileSync(dir+'/'+f,'utf8'),f);
 let d=read(p.file);
 if(p.id==='compare'){
   const ref=read('AME2026_Q_beta_minus.csv'),key=t=>t.columns.find(c=>c.label==='value').key;
   d=C.compareRows(ref.rows,d.rows,{referenceKey:key(ref),externalKey:key(d),referenceFactor:1,edition:'AME2026',externalLabel:'NuDat3',unit:'keV',allowCoordinate:true});
 }
 const n=d.rows.some(C.validNuclearIdentity);
 const keys=C.defaultPlotAxes(d.columns,n),layout=p.chain_layout;
 if(p.id==='generic_mrtof')keys.splice(0,3,...['laps','Flight time [µs]','Resolving power'].map(name=>d.columns.find(c=>c.label===name).key));
 const half=p.id==='paper_view_6';
 if(half) keys[0]=d.columns.find(c=>c.label==='N_plot').key;
 if(layout)keys[0]=d.columns.find(c=>c.label===layout.x).key;
 const prep=C.prepare(d.rows,{keys,limits:p.N?[half?p.N.map(x=>x+.5):layout?.range||p.N,p.Z]:[],parity:p.parity||'all',scales:['linear','linear',p.zscale||'linear']});
 assert(prep.points.length,'empty');
 if(half){
   const bins=C.bins2D(prep.points,[[86,97],[53.5,66.5]],11,13,[0,1],'',{mode:'unit',integer:['half',true]});
   assert.equal(bins.length,130);
   for(const b of bins){
     const pt=prep.points[b.single_point_index];
     assert.equal(b.x0,pt.raw[0]-.5);assert.equal(b.x1,pt.raw[0]+.5);
     assert.equal(b.y0,pt.raw[1]-.5);assert.equal(b.y1,pt.raw[1]+.5);
   }
   assert.deepEqual([Math.min(...bins.map(b=>b.x0)),Math.max(...bins.map(b=>b.x1))],[86,97]);
 }
 if(p.target)assert(prep.points.some(pt=>pt.row.label===p.target),'missing '+p.target);
 const scene=R.build(prep,{mode:layout?'scatter':p.mode||'scatter',plane:layout?.plane||(layout?'xz':p.mode?.startsWith('heat-')||p.id==='e2markers'?'xy':'3d'),labels:keys.map(k=>d.columns.find(c=>c.key===k).label),histMetric:'value',integerAxes:[half?'half':n,n,false],binMode:n?'unit':'uniform',palette:p.palette||'viridis',colourOptions:{method:'continuous',roundOut:true},camera:{az:p.id?.startsWith('e2')?-30:-39,el:28,zoom:1,panX:0,panY:0},font:15,size:3.8,zAspect:.72,barWidth:.83},900,560);
 const svg=R.svg(scene);
 if(half){
   const ticks=scene.shapes.filter(s=>s.kind==='axisTick'&&s.axis===0);
   assert(ticks.length&&ticks.every(s=>s.raw%1===.5),'expected half-step ticks');
 }
 assert(svg.includes('<svg')&&!/NaN|Infinity/.test(svg),'invalid SVG');
 if(process.env.PREVIEW && p.id)fs.writeFileSync(process.env.PREVIEW+'/'+p.id+'.svg',svg);
 passed++;
 }catch(e){console.error(p.id||p.file,e.message);failed++;}
}
console.log({visuals:visuals.length,files:files.length,recipes:M.manuscriptExamples.length,passed,failed});process.exitCode=failed?1:0;
