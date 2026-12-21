const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('static/js/mass-surface.js','utf8');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.classList={add(){}};this.value='';this.listeners=[]}
 append(...nodes){this.children.push(...nodes)}
 insertBefore(node,ref){this.children.splice(this.children.indexOf(ref),0,node)}
 get firstChild(){return this.children[0]||this.textNode}
 set textContent(s){this.textNode={textContent:s}}
 get textContent(){return this.textNode?.textContent||this.children.map(n=>n.textContent).join('')}
 querySelector(tag){return this.children.find(n=>n.tag===tag)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 addEventListener(name,fn){if(name==='change')this.listeners.push(fn)}
 dispatchEvent(){this.listeners.forEach(f=>f())}
 closest(){return null}
 focus(){}
}
for(const lang of ['en','zh','de','fi','ja','fr'])test('OES chain menu and help '+lang,()=>{
 const window={document:{baseURI:'https://example.org/',documentElement:{lang},createElement:t=>new Element(t),createTextNode:s=>({textContent:s})},ZGPhysics:require('../static/js/physics.js'),ZGAMEEvaluated:require('../static/js/ame-evaluated.js')};
 vm.runInNewContext(source,{window,URL,Event});
 const M=window.ZGMassSurface,q=new Element('select'),keys=Object.keys(M.paper);
 assert.equal(keys.length,16);
 q.options=[...keys,...Array.from({length:68},(_,i)=>'other'+i)].map(value=>({value,textContent:value,parentElement:{label:'group'}}));
 let box,shortcuts;
 M.chainPanel({after(){},before(x){if(x.tag==='p')shortcuts=x;else box=x}},q,'/calc/',()=>[50,82],k=>k);
 const items=box.querySelector('div').children.filter(e=>e.tag==='details');
 assert.equal(items.length,84);
 const visible=()=>items.filter(e=>!e.hidden);
 shortcuts.children[0].onclick();assert.equal(visible().length,16);assert(visible().every(e=>e.dataset.oesKey));
 shortcuts.children[1].onclick();assert.equal(visible().length,68);assert(visible().every(e=>e.dataset.filterGuide));
 box.querySelector('span').children[0].onclick();assert.equal(visible().length,84);
 for(const [i,item] of items.entries()){
  const key=q.options[i].value,button=item.querySelector('button');
  assert.equal(item.firstChild.tag,'summary');
  if(i<16){assert.equal(item.dataset.oesKey,key);assert(item.textContent.includes(M.paper[key].formula))}
  button.onclick();assert.equal(q.value,key);assert.equal(button['aria-pressed'],'true');
 }
});

test('chart example actions, forward and reverse, with open and conflicting gates',async()=>{
 const M=require('../static/js/mass-surface.js'),ui=fs.readFileSync('static/js/nuclide-chart.js','utf8');
 const block=ui.slice(ui.indexOf('const paperPicker='),ui.indexOf('// Some host themes collapse'));
 const fields={},chainInput=k=>fields[k]??={value:''},studio={dataset:{studioState:'ready'},scrollIntoView(){}};
 let gate={enabled:false},action,draws=0,target=null;
 const root={zgGetCoordinateGate:()=>gate,zgSetCoordinateGate:(enabled,g)=>{gate={enabled,...g};return true},
   querySelector:k=>k==='[data-nc-studio]'?studio:chainInput(k),zgApplyManuscriptExample:(r,v)=>{target=[r.id,v]}};
 const ctx={window:{ZGMassSurface:{...M,examplePicker:(_,fn)=>{action=fn}}},document:{},chartReady:true,evaluationYear:'2026',
   root,precisionLanguage:'en',exampleErrors:[],gateRevision:0,exampleGateRevision:-1,previousExampleGate:null,undoExampleGate:{},
   M:{get:k=>k},key:(z,n)=>[z,n],hiddenLegend:new Set(),refreshExplanation(){},chainInput,chain:null,
   pq:{dispatchEvent(){draws++}},pchain:{},shellX:{},pc:studio,activeChainType:'Z',rangeMemory:{},Event};
 vm.runInNewContext(block,ctx);
 const examples=M.manuscriptExamples;
 assert.equal(examples.length,64);
 for(const r of [...examples,...examples.slice().reverse()]){
   gate={enabled:true,nMin:r.N[0]+1};
   const before=draws;
   for(const v of ['chain','2d','3d','landscape'])await assert.rejects(action(r,v),/shared gate/);
   assert.equal(draws,before);
   await action(r,'gate');
   assert.deepEqual([gate.nMin,gate.nMax,gate.zMin,gate.zMax],[...r.N,...r.Z]);
   await action(r,'chain');assert.equal(draws,before+1);
   const {fixed,fixedAxis,variable}=M.exampleWindow(r);
   assert.equal(ctx.pchain.value,fixedAxis);
   assert.deepEqual(['c0','c1','x0','x1'].map(k=>Number(fields[k].value)),[fixed[0],fixed.at(-1),...variable]);
   assert.equal(fields['exp-filter'].value,'measured');
   gate={enabled:false};
   for(const v of ['2d','3d','landscape']){await action(r,v);assert.deepEqual(target,[r.id,v]);}
 }
});

test('uncertainty views switch dimensions, preserve N/Z and reject pending edits',async()=>{
 const ui=fs.readFileSync('static/js/nuclear-3d-ui.js','utf8'),actions={},state={x:'N',y:'Z',z:'me',xmin:50,xmax:82,zmin:-500,histBase:"xz",histHeightScale:"log"};
 let draft=false;
 const ctx={button:(id,title,parent,fn)=>actions[id]=fn,words:a=>a,scientificReview:{},pendingInput:()=>draft,
  cols:()=>['N','Z','me','__science:sigma:me','__science:relative:me'].map(key=>({key,label:key,unit:key.includes('relative')?'%':'keV'})),
  v:k=>state[k],set:(k,x)=>state[k]=x,defaults:{palette:'viridis'},syncWorkspaceUI(){},resetColourConfig(){},
  mapStyle:{value:'columns'},mapFeedback:{},enableComposite(){state.composite=true;state.plane='3d'},applyColourConfig(){},syncModeControls(){},syncLayout(){},refresh(){},host:{dataset:{studioState:'ready'}},goTo(){},plotHost:{}};
 vm.runInNewContext(ui.slice(ui.indexOf("for(const [id,title,mode] of [['science-sigma'"),ui.indexOf('recordFilterPanel.append(scientificReview)')),ctx);
 await actions['science-sigma']();assert.equal(state.histBase,'xy');assert.equal(state.histHeightScale,'linear');assert.equal(state.mode,'hist3d');assert.equal(state.sideMode,'heat-value');assert.equal(state.zmin,'');assert.equal(state.xmin,50);
 ctx.mapStyle.value='flat';await actions['science-relative']();assert.equal(state.mode,'heat-value');assert.equal(state.composite,false);assert.equal(state.z,'__science:relative:me');assert.equal(state.xmax,82);
 await actions['science-physical']();assert.equal(state.z,'me');draft=true;await assert.rejects(actions['science-sigma'](),/Apply/);
});

test('all offered nearby windows support model and imported data, and OES uses the active chain',()=>{
 const ui=fs.readFileSync('static/js/nuclide-chart.js','utf8');
 const widths=JSON.parse(ui.match(/for\(const n of (\[0,1,2,3,5\])\)spanSelect/)[1]);
 const cap=Number(ui.match(/const advanced=shown<=(\d+)/)[1]);
 for(const d of widths)assert.ok(2*d+1<=cap);
 const fn=ui.match(/oesLab.href,(\(\)=>[^,]+),quantityHelp/)[1];
 assert.deepEqual(vm.runInNewContext('('+fn+')()',{chain:[50,82],pin:[28,50]}),[50,82]);
});
test('choosing a map quantity does not reactivate inactive draft gates',()=>{
 const ui=fs.readFileSync('static/js/nuclear-3d-ui.js','utf8');
 const controls={qualityKey:{},recordFiltersEnabled:{},stateGate:{}};
 let active=false,draws=0;
 vm.runInNewContext(ui.split('\n').find(l=>l.includes("for(const k of recordFilterKeys)control[k].onchange")),{control:controls,recordFilterKeys:Object.keys(controls),set(k,x){active=x},requestRefresh(){draws++}});
 controls.qualityKey.onchange();assert.equal(active,false);assert.equal(draws,1);
 controls.stateGate.onchange();assert.equal(active,true);
 assert.match(ui,/visible\(item,filters\|\|item.contains\(control.pairingGate\)\|\|item.contains\(control.qualityKey\)\)/);
});

test('OES return links preserve deployment prefix, language and evaluated nucleus',()=>{
 const s=fs.readFileSync('static/oes/lab.js','utf8');
 const block=s.slice(s.indexOf(' function syncChartReturn()'),s.indexOf(' if(chartLink){'));
 for(const path of ['/','/igisol.github.io/','/traps.github.io/'])for(const lang of ['en','zh','de','fi','fr','ja']){
   const base='https://gezhuang0717.github.io'+path,chartLink={},values={z:50,n:82};
   const sync=vm.runInNewContext(block+';syncChartReturn',{URL,chartLink,lang,document:{baseURI:base+'oes/?lang='+lang},data:{rows:[[50,132,'Sn']]},$:k=>({valueAsNumber:values[k]})});
   sync();assert.equal(chartLink.href,base+'CoN_PT/'+(lang==='en'?'':lang+'.html')+'?nuclide=132Sn#nuclide-chart');
   values.n=NaN;sync();assert(!chartLink.href.includes('nuclide='));
 }
});
