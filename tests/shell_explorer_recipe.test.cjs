const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js'),CP=require('../static/js/chain-plot.js');
const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8'),chart=fs.readFileSync(path.join(__dirname,'../static/js/nuclide-chart.js'),'utf8');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function fixture(){
 const content={children:[],append(...x){this.children.push(...x)}},nodes=[],actions={},downloads=[],settings={source:'ame',x:'N',y:'Z',z:'me',rangeX:true,rangeY:true,rangeZ:true,workspaceMode:'studio3d'},events={},host={dataset:{studioPoints:'27',studioState:'ready',studioRendered:'27'}};
 const mk=(tag,attrs={})=>{const node={tag,attrs,children:[],dataset:{},style:{},value:attrs.value??'',textContent:attrs.text??'',checked:false,validity:{badInput:false},append(...x){this.children.push(...x)},add(o){this.children.push(o)},scrollIntoView(){}};nodes.push(node);return node;};
 const root={dataset:{activeEvaluation:'2026'},addEventListener(k,f){(events[k]??=[]).push(f)},fire(k,detail){for(const f of events[k]||[])f({detail})},zgGetCoordinateGate(){return gate},zgSetCoordinateGate(on,g){gate=CP.coordinateGate(on,g);this.fire('zg-nz-gate-change',gate);return true;}};
 let gate=CP.coordinateGate(false),policy={Z:[2,8,20,28,50,82],N:[2,8,20,28,50,82,126]};
 const ctx=vm.createContext({C,W,root,content,host,mk,Blob,words:a=>a,Option:function(t,v){this.text=t;this.value=v;},save:(b,n)=>downloads.push([b,n]),button:(id,label,parent,fn)=>{const a=mk('button',{text:label});a.onclick=fn;actions[id]=a;parent.append(a);return a;},window:{ZGChainPlot:CP,ZGShells:{snapshot:()=>structuredClone(policy),validate:o=>{for(const axis of ['Z','N'])if(!o[axis].length||o[axis].some((n,i)=>!Number.isInteger(n)||n<1||n>350||i&&n<=o[axis][i-1]))throw Error('Invalid closure policy');return o;},apply:o=>{policy=structuredClone(o);root.fire('zg-shell-policy-change',policy);}}},settings,loading:false,ready:true,dataset:{selectionId:'ame'},set:(k,v)=>settings[k]=v,v:k=>settings[k],chainActive:()=>settings.workspaceMode==='chain1d',plotHost:mk('div'),chainPanel:mk('div'),resetStyle(){},clearFilters(){settings.rangeX=settings.rangeY=settings.rangeZ=false},setGuide(){},overlayKeys:[],hiddenChainSeries:new Set(),chainDefaults:{},fitChain(){},syncChainType(){},syncWorkspaceUI(){},syncLayout(){},refresh:async()=>{},changeSource:async()=>{ctx.dataset={selectionId:settings.source}},exportChain(){},exportPanel(){},saveSettings(){},settingsFile:{click(){}},status:{textContent:'ready'},chainStatus:{textContent:'ready'},sourceLabel:()=>settings.source,values:()=>settings.source});
 vm.runInContext(slice(chart,'  const shellCases=[];','  root.zgNuclearStudio=')+";globalThis.api={shellCases,columns:()=>["+['d2n','d2p','s2n','s2p','me','d3n','d3p','RN','RN_OES','bea','sn','sp','qbm','qa','radius','offset'].map(k=>"{key:'"+k+"'}").join(',')+"]};"+slice(src,'function shellRecipe(raw,items){','\nconst status=')+";globalThis.examples=shellRecipeExamples();globalThis.validate=r=>shellRecipe(r,api.shellCases);",ctx);
 return {ctx,root,nodes,actions,downloads,settings,policy:()=>policy,gate:()=>gate,find:(label)=>nodes.find(x=>x.attrs['aria-label']===label),plot:()=>nodes.find(x=>x.attrs['data-shell-recipe-action']==='plot')};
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
