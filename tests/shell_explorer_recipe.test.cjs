const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js'),CP=require('../static/js/chain-plot.js');
const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8'),chart=fs.readFileSync(path.join(__dirname,'../static/js/nuclide-chart.js'),'utf8');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function fixture(){
 const content={children:[],append(...x){this.children.push(...x)}},nodes=[],actions={},downloads=[],settings={source:'ame',x:'N',y:'Z',z:'me',rangeX:true,rangeY:true,rangeZ:true,workspaceMode:'studio3d'},events={},host={dataset:{studioPoints:'27',studioState:'ready',studioRendered:'27'}};
 const mk=(tag,attrs={})=>{const node={tag,attrs,children:[],options:[],dataset:{},style:{},value:attrs.value??'',textContent:attrs.text??'',checked:false,validity:{badInput:false},append(...x){this.children.push(...x)},add(o){this.children.push(o);this.options.push(o);if(this.options.length===1)this.value=o.value},scrollIntoView(){}};nodes.push(node);return node;};
 const root={dataset:{activeEvaluation:'2026'},addEventListener(k,f){(events[k]??=[]).push(f)},fire(k,detail){for(const f of events[k]||[])f({detail})},zgGetCoordinateGate(){return gate},zgSetCoordinateGate(on,g){gate=CP.coordinateGate(on,g);this.fire('zg-nz-gate-change',gate);return true;}};
 const synthRead=async(source,keys)=>{
  const rows=[];
  const geom=source.startsWith('geometry_'),g=geom?ctx.api.shellCases.find(x=>x.id===source):null;
  const n0=geom?(g.a==='N'?g.c:g.f):0,z0=geom?(g.a==='Z'?g.c:g.f):0;
  const nMin=geom?Math.max(0,n0-8):0,nMax=geom?n0+8:140,zMin=geom?Math.max(1,z0-8):1,zMax=geom?Math.min(118,z0+8):95;
  for(let Z=zMin;Z<=zMax;Z++)for(let N=nMin;N<=nMax;N++){const row={id:Z+','+N,Z,N,A:Z+N,state:geom?'coordinate':'g',source:geom?'Coordinate grid only':'AME',sourceKind:geom?'analytical-coordinate-grid':'AME',values:{N:C.datum(N,0),Z:C.datum(Z,0)}};for(const k of keys)if(!row.values[k])row.values[k]=C.datum(N-Z,0);rows.push(row);}
  return {rows};
 };
 let gate=CP.coordinateGate(false),policy={Z:[2,8,20,28,50,82],N:[2,8,20,28,50,82,126]};
 const ctx=vm.createContext({C,W,synthRead,root,content,host,mk,Blob,words:a=>a,localized:a=>a,localPhrases:a=>a,Option:function(t,v){this.text=t;this.value=v;},save:(b,n)=>downloads.push([b,n]),button:(id,label,parent,fn)=>{const a=mk('button',{text:label});a.onclick=fn;actions[id]=a;parent.append(a);return a;},window:{ZGChainPlot:CP,ZGShells:{snapshot:()=>structuredClone(policy),validate:o=>{for(const axis of ['Z','N'])if(!o[axis].length||o[axis].some((n,i)=>!Number.isInteger(n)||n<1||n>350||i&&n<=o[axis][i-1]))throw Error('Invalid closure policy');return o;},apply:o=>{policy=structuredClone(o);root.fire('zg-shell-policy-change',policy);}}},settings,loading:false,dirty:false,ready:true,referenceSettings:new Map(),rebuildReferenceControls(){},dataset:{selectionId:'ame'},set:(k,v)=>settings[k]=v,v:k=>settings[k],chainActive:()=>settings.workspaceMode==='chain1d',plotHost:mk('div'),chainPanel:mk('div'),resetStyle(){},clearFilters(){settings.rangeX=settings.rangeY=settings.rangeZ=false},setGuide(){},overlayKeys:[],hiddenChainSeries:new Set(),chainDefaults:{},fitChain(){},syncChainType(){},syncWorkspaceUI(){},syncLayout(){},refresh:async()=>{},changeSource:async()=>{ctx.dataset={selectionId:settings.source}},exportChain(){},exportPanel(){},saveSettings(){},settingsText:()=>JSON.stringify({settings,gate,policy,host:host.dataset}),restoreSettings:async raw=>{const before=JSON.parse(raw);for(const k of Object.keys(settings))delete settings[k];Object.assign(settings,before.settings);gate=before.gate;policy=before.policy;Object.assign(host.dataset,before.host);},settingsFile:{click(){}},status:{textContent:'ready'},chainStatus:{textContent:'ready'},sourceLabel:()=>settings.source,values:()=>settings.source});
 vm.runInContext(slice(chart,'  const shellCases=[];','  root.zgNuclearStudio=')+";globalThis.api={shellCases,read:synthRead,columns:()=>["+['d2n','d2p','s2n','s2p','me','d3n','d3p','RN','RN_OES','bea','sn','sp','qbm','qa','radius','offset'].map(k=>"{key:'"+k+"'}").join(',')+"]};"+slice(src,'function shellRecipe(raw,items){','\nconst status=')+";globalThis.examples=shellRecipeExamples();globalThis.validate=r=>shellRecipe(r,api.shellCases);globalThis.plan=shellPlan;globalThis.coverage=shellCoverage;",ctx);
 return {ctx,root,host,nodes,actions,downloads,settings,policy:()=>policy,gate:()=>gate,find:(label)=>nodes.find(x=>x.attrs['aria-label']===label),plot:()=>nodes.find(x=>x.attrs['data-shell-recipe-action']==='plot')};
}
test('all eight recipes round-trip CSV/TXT with real table reader and inclusive gates',()=>{
 const f=fixture();assert.equal(f.ctx.examples.length,8);
 for(const [,r] of f.ctx.examples)for(const sep of [',','\t']){
  const t=C.readTable(W.table(['key','value'],Object.entries(r),sep));const d=f.ctx.validate(Object.fromEntries(t.rows));
  assert.equal(d.raw.closure,r.closure);assert.equal(d.raw.view,r.view);
  assert(CP.inCoordinateGate(d.gate,+r.zMin,+r.nMin));assert(!CP.inCoordinateGate(d.gate,+r.zMin,+r.nMin-1));
 }
});
test('invalid recipes fail before applying any policy or gate',()=>{
 const f=fixture(),r=f.ctx.examples[0][1];for(const patch of [{nMin:'41'},{zMax:'1.2'},{extra:'20;22'},{extra:'22;22'},{fixed:'119'},{shell_N:'8;2'},{quantity:'unknown'},{gate:'yes'},{schema:'other'}])assert.throws(()=>f.ctx.validate({...r,...patch}));
 assert.equal(f.gate().enabled,false);assert(!f.policy().N.includes(34));
});
test('gate-only action preserves observable and existing axis limits, fit clears physical limits only',()=>{
 const f=fixture();f.find('N min').value='48';f.find('N max').value='50';f.find('Z min').value='25';f.find('Z max').value='30';
 f.actions['shell-gate-only'].onclick();assert.equal(f.settings.z,'me');assert.equal(f.settings.rangeX,true);assert.equal(f.gate().nMin,48);
 f.actions['shell-gate-fit'].onclick();assert.equal(f.settings.rangeX,false);assert.equal(f.settings.rangeY,false);assert.equal(f.settings.rangeZ,true);
 f.find('N min').value='90';assert.throws(()=>f.actions['shell-gate-only'].onclick());assert.equal(f.gate().nMin,48);
 f.actions['shell-gate-clear'].onclick();assert.equal(f.gate().enabled,false);
});
test('worked example builds exact gate in main chain then surface; staged policy and settings remain distinct',async()=>{
 const f=fixture(),ex=f.find('Load worked example');ex.value='0';ex.onchange();assert.equal(f.gate().enabled,false);assert(!f.policy().N.includes(34));
 await f.plot().onclick();assert.equal(f.settings.workspaceMode,'chain1d');assert.equal(f.settings.chainType,'isotope');assert.equal(f.settings.chainFixedZ,20);assert.equal(f.settings.chainExtraZ,'18,22');assert(f.policy().N.includes(34));assert.equal(f.gate().nMin,28);
 ex.value='1';ex.onchange();await f.plot().onclick();assert.equal(f.settings.chainCoordinate,'val_n_signed');assert.equal(f.settings.chainConnect,false);
 ex.value='2';ex.onchange();await f.plot().onclick();assert.equal(f.settings.workspaceMode,'studio3d');assert.equal(f.settings.z,'s2n');assert.equal(f.settings.mode,'surface');assert.equal(f.settings.rangeX,false);assert.equal(f.gate().zMin,26);
});
test('file download, edited recipe import, exact band plot and invalid import retain gate',async()=>{
 const f=fixture(),ex=f.find('Load worked example');ex.value='3';ex.onchange();
 f.actions['shell-recipe-csv'].onclick();const [blob,name]=f.downloads.at(-1);assert.equal(name,'shell-setup.csv');const data=C.readTable(await blob.text()),r=Object.fromEntries(data.rows);r.nMin='80';r.nMax='84';
 const file=f.find('Load shell setup');file.files=[{size:100,text:async()=>W.table(['key','value'],Object.entries(r),'\t')}];await file.onchange();assert.equal(String(f.find('N min').value),'80');assert.equal(f.gate().enabled,false);
 await f.plot().onclick();assert.equal(f.gate().nMin,80);assert.equal(f.settings.mode,'heat-value');assert.equal(f.settings.plane,'xy');
 r.nMin='85';file.files=[{size:100,text:async()=>W.table(['key','value'],Object.entries(r),'\t')}];await file.onchange();assert.equal(f.gate().nMin,80);assert.equal(String(f.find('N min').value),'80');
});
test('coverage preview and empty build leave gate, policy, source and old plot unchanged',async()=>{
 const f=fixture(),ex=f.find('Load worked example');ex.value='0';ex.onchange();
 const before=JSON.stringify(f.settings),beforeGate=JSON.stringify(f.gate()),beforePolicy=JSON.stringify(f.policy());
 await f.actions['shell-preview-coverage'].onclick();
 assert.equal(JSON.stringify(f.settings),before);assert.equal(JSON.stringify(f.gate()),beforeGate);assert.equal(JSON.stringify(f.policy()),beforePolicy);
 f.ctx.api.read=async()=>({rows:[]});await f.plot().onclick();
 assert.equal(JSON.stringify(f.settings),before);assert.equal(JSON.stringify(f.gate()),beforeGate);assert.equal(JSON.stringify(f.policy()),beforePolicy);
 assert(f.nodes.some(n=>n.textContent.includes('NO DATA')));
});
test('proton-closure R(N) is a neutron stencil; exact band and parity sparse surfaces fall back',async()=>{
 const f=fixture(),pick=f.find('Closure'),q=f.find('Quantity'),view=f.find('View');pick.value='geometry_Z50';pick.onchange();
 q.value='RN';q.onchange();view.value='surface';view.onchange();f.actions['shell-gate-exact'].onclick();await f.plot().onclick();
 assert.equal(f.settings.z,'RN');assert.equal(f.settings.mode,'scatter');assert.equal(f.gate().zMin,50);assert.equal(f.gate().zMax,50);
 assert(f.nodes.some(n=>n.textContent.includes('rendered 3D scatter')));
});
test('analytical N184 geometry has complete surface cells; no invented mass rows',async()=>{
 const f=fixture(),ex=f.find('Load worked example');ex.value='7';ex.onchange();await f.plot().onclick();
 assert.equal(f.settings.source,'geometry_N184');assert.equal(f.settings.z,'offset');assert.equal(f.settings.mode,'surface');
 const d=f.ctx.validate(f.ctx.examples[7][1]),p=f.ctx.plan(d),data=await f.ctx.api.read(p.source,['N','Z',p.q]),cv=f.ctx.coverage(d,p,data);
 assert.equal(cv.points,221);assert.equal(cv.faces,192);assert.equal(cv.actualLayout,'surface');
});
test('candidate folded view stages selected closure automatically; invalid geometry fold is not silently plotted',async()=>{
 const f=fixture(),pick=f.find('Closure'),q=f.find('Quantity'),view=f.find('View');
 pick.value='geometry_N34';pick.onchange();view.value='fold';view.onchange();assert(!f.policy().N.includes(34));
 await f.plot().onclick();assert(f.policy().N.includes(34));assert.equal(f.settings.chainCoordinate,'val_n_signed');
 q.value='radius';q.onchange();assert.equal(view.value,'scatter');
});

test('hidden fixed input, disabled invalid gate and old log/weight/reference settings do not poison a new view',async()=>{
 const f=fixture(),ex=f.find('Load worked example');ex.value='2';ex.onchange();
 f.find('Fixed other coordinate').value='';f.find('Fixed other coordinate').validity.badInput=true;
 const enable=f.nodes.find(n=>n.attrs.type==='checkbox'&&n!==f.find('Apply draft closure policy'));enable.checked=false;
 f.find('N min').validity.badInput=true;f.find('N min').value='9999';
 Object.assign(f.settings,{xscale:'log',yscale:'log',zscale:'log',weightEnabled:true,weight:'s2n'});
 f.ctx.referenceSettings.set('ame',{enabled:true,colour:'#123456'});
 await f.plot().onclick();
 assert.equal(f.gate().enabled,false);assert.equal(f.settings.z,'s2n');for(const k of ['xscale','yscale','zscale'])assert.equal(f.settings[k],'linear');
 assert.equal(f.settings.weightEnabled,false);assert.equal(f.ctx.referenceSettings.get('ame').enabled,false);
});
test('plot can keep current shell policy instead of applying example policy; folded view requires closure',async()=>{
 const f=fixture(),ex=f.find('Load worked example'),use=f.find('Apply draft closure policy');ex.value='0';ex.onchange();use.checked=false;
 await f.plot().onclick();assert(!f.policy().N.includes(34));assert.equal(f.settings.chainQuantity,'d2n');
 ex.value='1';ex.onchange();use.checked=false;
 const before=JSON.stringify(f.settings);await f.plot().onclick();assert.equal(JSON.stringify(f.settings),before);assert(!f.policy().N.includes(34));
});
test('post-preview render failure restores previous gate and settings rather than leaving empty plot',async()=>{
 const f=fixture(),ex=f.find('Load worked example');ex.value='0';ex.onchange();
 const before=JSON.stringify(f.settings),gate=JSON.stringify(f.gate()),policy=JSON.stringify(f.policy());
 f.ctx.refresh=async()=>{f.host.dataset.studioState='error';f.host.dataset.studioError='Synthetic renderer failure';};
 await f.plot().onclick();assert.equal(JSON.stringify(f.settings),before);assert.equal(JSON.stringify(f.gate()),gate);assert.equal(JSON.stringify(f.policy()),policy);
 assert(f.nodes.some(n=>n.textContent.includes('Previous session restored')));
});
test('current exports reject empty views; setup files remain saveable',()=>{
 const f=fixture();f.host.dataset.studioState='empty';f.host.dataset.studioRendered='0';
 assert.throws(()=>f.actions['shell-export-png'].onclick(),/No current rendered/);
 assert.throws(()=>f.actions['shell-session'].onclick(),/No current rendered/);
 f.actions['shell-recipe-txt'].onclick();assert.equal(f.downloads.at(-1)[1],'shell-setup.txt');
});
