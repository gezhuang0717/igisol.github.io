const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js'),CP=require('../static/js/chain-plot.js'),M=require('../static/js/mass-surface.js');
const dir=path.join(__dirname,'..'),chart=fs.readFileSync(path.join(dir,'static/js/nuclide-chart.js'),'utf8'),ui=fs.readFileSync(path.join(dir,'static/js/nuclear-3d-ui.js'),'utf8');
const clip=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const ctx={C,ZGMassSurface:M,window:{ZGChainPlot:CP,ZGShells:{validate:x=>x}}};vm.runInNewContext(clip(chart,'  const shellCases=[];','  root.zgNuclearStudio=')+clip(ui,'function shellRecipe(raw,items){','function shellGallery(){')+';globalThis.cases=shellCases;globalThis.recipe=r=>shellRecipe(r,shellCases);globalThis.plan=shellPlan;globalThis.coverage=shellCoverage;globalThis.examples=shellRecipeExamples();',ctx);
const rawPath=process.env.SHELL_AME2026_JSON||path.join(dir,'static/data/ame2026.json'),fallback=path.join(dir,'r141_sources/static/data/ame2026.json'),file=fs.existsSync(rawPath)?rawPath:fallback;
const raw=JSON.parse(fs.readFileSync(file,'utf8')),masses=new Map(raw.rows.map(([z,a,e,v,s,est,se])=>[z+','+(a-z),{v,e:s,est:!!est,sigmaEst:!!se,id:'AME2026:'+z+'-'+(a-z)+'-0'}]));
const get=(z,n)=>masses.get(z+','+n)||null;
const surface=M.create(()=>get,{MEn:get(0,1),MEH:get(1,0),MEa:get(2,2),MEd:get(1,1)});
const keys=[...Object.keys(M.paper),'d2n','d2p','s2n','s2p','d3n','d3p','RN','RN_OES','bea','me','sn','sp','qbm','qa'];
const rows=raw.rows.map(([Z,A,e])=>{const N=A-Z,d=surface.derive(Z,N),values={N:C.datum(N,0),Z:C.datum(Z,0)};for(const k of keys){const q=d[k==='bea'?'BEA':k];values[k]=q?C.datum(q.v/1000,q.e==null?null:q.e/1000,q.est,q.sigmaEst,'Offline mass stencil; covariance not loaded'):null;}return {Z,N,A,id:Z+','+N,state:'g',source:'AME2026',values};});
function geo(c){const rows=[];for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){const Z=c.a==='Z'?c.c+i:c.f+j,N=c.a==='N'?c.c+i:c.f+j;if(Z<1||Z>118||N<0)continue;rows.push({Z,N,A:Z+N,id:Z+','+N,state:'coordinate',source:'Coordinate grid only',sourceKind:'analytical-coordinate-grid',values:{N:C.datum(N,0),Z:C.datum(Z,0),radius:C.datum(Math.hypot(i,j),0),offset:C.datum(i,0)}});}return {rows};}
const quantities=[...Object.keys(M.paper),'gap','sep','pair','RN','RN_OES','bea','me','sn','sp','s2n','s2p','d2n','d2p','qbm','qa','radius','offset'];
const views=['surface','hist3d','stems','scatter','heat-value','project','xz','yz','chain','family','fold'];
function recipe(item,quantity,view){const N=item.a==='N'?item.c:item.f,Z=item.a==='Z'?item.c:item.f;
 const std={Z:[2,8,20,28,50,82],N:[2,8,20,28,50,82,126]};if(view==='fold')std[item.a]=[...new Set([...std[item.a],item.c])].sort((a,b)=>a-b);
 const lo=item.a==='N'?1:0,hi=item.a==='N'?118:350;
 return {schema:'shell-recipe-v1',closure:item.id,quantity,view,gate:'true',nMin:String(Math.max(0,N-8)),nMax:String(N+8),zMin:String(Math.max(1,Z-8)),zMax:String(Math.min(118,Z+8)),fixed:String(item.f),extra:view==='family'?[...new Set([Math.max(lo,item.f-2),Math.min(hi,item.f+2)])].filter(x=>x!==item.f).join(';'):'',parity:'all',measured:'false',shell_Z:std.Z.join(';'),shell_N:std.N.join(';')};
}
test('all shell/quantity/view combinations: actual AME2026 mass-stencil coverage or explicitly analytical grid',()=>{
 const results=[];for(const item of ctx.cases)for(const quantity of quantities)for(const view of views){
  const d=ctx.recipe(recipe(item,quantity,view));if(['radius','offset'].includes(quantity)&&view==='fold'){assert.throws(()=>ctx.plan(d));results.push([item.id,quantity,view,'unsupported_geometry_fold',0,0,'']);continue;}
  const p=ctx.plan(d),c=ctx.coverage(d,p,p.geo?geo(item):{rows});
  assert(c.points<=c.quantityRows&&c.quantityRows<=c.gatedRows&&c.gatedRows<=c.sourceRows);assert(c.exact<=c.points);
  if(p.layout==='surface'&&c.points){assert(c.faces>0||c.actualLayout==='scatter');}
  results.push([item.id,quantity,view,c.points?c.actualLayout===view?'ready':'scatter_fallback':'no_data',c.points,c.exact,c.faces??'']);
 }
 const summary=Object.fromEntries([...new Set(results.map(r=>r[3]))].map(k=>[k,results.filter(r=>r[3]===k).length]));
 assert.equal(results.length,ctx.cases.length*quantities.length*views.length);
 assert(results.some(r=>r[0]==='geometry_N184'&&r[1]==='gap'&&r[3]==='no_data'));
 assert(results.some(r=>r[0]==='geometry_Z50'&&r[1]==='RN'&&r[3]==='ready'));
 assert(results.some(r=>r[0]==='geometry_N184'&&r[1]==='offset'&&r[2]==='surface'&&r[6]>0));
 if(process.env.SHELL_COVERAGE_CSV)fs.writeFileSync(process.env.SHELL_COVERAGE_CSV,'closure,quantity,requested_view,outcome,points,on_closure,surface_faces\n'+results.map(x=>x.join(',')).join('\n')+'\n');
 console.log('SHELL_MATRIX',JSON.stringify({inputRows:raw.rows.length,combinations:results.length,...summary}));
});
test('analytical geometry faces render in vector output, unknown coordinate records remain unmeshed',()=>{
 const item=ctx.cases.find(x=>x.id==='geometry_N184'),d=ctx.recipe(recipe(item,'offset','surface')),data=geo(item);
 const p=C.prepare(data.rows,{keys:['N','Z','offset']});assert.equal(C.mesh(p.points).length,192);
 const s=R.build(p,{mode:'surface',plane:'3d',labels:['N','Z','N − 184'],units:['','','count']},960,540);
 assert(s.rendered>0);assert.equal(s.shapes.filter(x=>x.kind==='surfaceFace').length,192);assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
 const nonGrid={...p,points:p.points.map(q=>({...q,row:{...q.row,sourceKind:'user-coordinate'}}))};assert.equal(C.mesh(nonGrid.points).length,0);
});
test('eight worked examples have actual available mass-stencil/geometry data and matching view semantics',()=>{
 for(const [name,r] of ctx.examples){const d=ctx.recipe(r),p=ctx.plan(d),c=ctx.coverage(d,p,p.geo?geo(d.item):{rows});assert(c.points>0,name);if(p.layout==='surface')assert(c.faces>0,name);if(p.layout==='family')assert(c.chainCounts.every(x=>x[1]>0),name);}
});
test('candidate shell guides are explicitly marked as hypotheses, not standard magic numbers',()=>{
 const old=globalThis.ZGShells;globalThis.ZGShells={shells:{Z:[2,8,20,28],N:[2,8,20,28,34,50]}};
 try{
  const c=ctx.cases.find(x=>x.id==='geometry_N34'),p=C.prepare(geo(c).rows,{keys:['N','Z','offset']});
  const s=R.build(p,{mode:'scatter',plane:'3d',labels:['N','Z','N − 34'],units:['','','count'],integerAxes:[true,true,false],magicGuides:true,magicGuideLabels:true},960,540);
  const svg=R.svg(s);assert.match(svg,/N=34\*/);assert.match(svg,/candidate hypothesis/);
 }finally{if(old===undefined)delete globalThis.ZGShells;else globalThis.ZGShells=old;}
});
