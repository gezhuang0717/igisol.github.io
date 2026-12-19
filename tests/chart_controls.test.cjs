const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const C = require('../static/js/chart-classes.js');
const UD = require('../static/js/chart-user-data.js');
const TD = require('../static/js/chart-typed-data.js');
const E = require('../static/js/chart-export.js');
const source = fs.readFileSync(path.join(__dirname, '../static/js/nuclide-chart.js'), 'utf8');
const template = fs.readFileSync(path.join(__dirname, '../layouts/_shortcodes/nuclide-chart.html'), 'utf8');
const cut = (a,b) => { const i=source.indexOf(a), j=source.indexOf(b,i); assert.ok(i>=0&&j>i,a); return source.slice(i,j); };
class Control {
  constructor(value='',checked=false) { this.value=value;this.checked=checked;this.disabled=false;this.hidden=false;this.attrs={};this.listeners={};this.dataset={};this.style={};this.files=[];this.parentElement={hidden:false}; }
  before(...buttons){this.buttons=buttons;}
  addEventListener(type,fn) { (this.listeners[type] ||= []).push(fn); }
  fire(type) { const event={target:this,key:'',preventDefault(){}};this['on'+type]?.(event);for(const fn of this.listeners[type]||[])fn(event); }
  setCustomValidity(text) { this.validationMessage=text; }
  getAttribute(key){return this.attrs[key]??null;}
  setAttribute(key,v) { this.attrs[key]=v; }
  removeAttribute(key) { delete this.attrs[key]; }
  replaceChildren(...options) { this.options=options;this.value=options[0]?.value||''; }
  append(...options) { this.options=(this.options||[]).concat(options); }
  querySelector(selector) { const m=/^option\[value=([^\]]+)\]$/.exec(selector);return m?(this.options||[]).find(o=>o.value===m[1])||null:null; }
}
function harness(initial='decay') {
  const controls=new Map(), get=name=>{name=name.replace(/\[data-nc="([^"\]]+)"\]/g,'[data-nc=$1]');if(!controls.has(name))controls.set(name,new Control());return controls.get(name);};
  for(const [name,value] of Object.entries({'nc-colour':initial,'nc-class-n':'9','nc-class-method':'equal','nc-class-scheme':'default','nc-class-edges':'','nc-mine-text':'','nc-mine-custom-unit':'counts','nc-mine-scale':'linear'}))get(name).value=value;
  const legend=new Control(), canvas=new Control();
  const root={dataset:{},querySelectorAll(){return [];},querySelector(selector){selector=selector.replace(/\[data-nc="([^"\]]+)"\]/g,'[data-nc=$1]');const m=/^\[name="?([^\]"]+)"?\]$/.exec(selector);return m?get(m[1]):selector==='.nc-legend'?legend:get(selector);}};
  const ctx={precisionLanguage:'en',gateAllows:()=>true,DISPLAY:{show:true,notation:'plusminus'},chartReady:false,lastDetailPoint:null,drawPlot(){},drawResidual(){},pointTable(){},root,sel:get('nc-colour'),legend,cv:canvas,mode:initial,manualRange:null,rangeByQuantity:new Map(),classBeforeRange:new Map(),filt:'all',zpar:'all',npar:'all',classOn:false,classN:9,classMethod:'equal',classText:'',classScheme:'default',classState:null,isolate:new Set(),isolateMode:'',
    emptyColour:'#e5e7eb',src:'ame',MOD:{frdm:{name:'FRDM'}},AUX:{ed:null},rows:[{value:-10},{value:0},{value:10},{value:90}],extraRows:[],USER:{map:new Map(),parsed:null},EL:[],M:new Map(),CL:C,RNG_UNIT:{dme:'keV'},DC:{},
    T:{cl_off_mode:'Fixed colours',cl_invalid_edges:'Enter 1-19 ascending valid class edges',range_active:'Manual range applied',range_auto_info:'Automatic range',range_clip:'out-of-range values clipped',range_off_mode:'Choose a numerical quantity',range_bad:'min must be smaller than max',range_log:'log10',cl_note_zero:'{n} classes',mine_status:'{m}/{n}/{e}',mine_unknown_count:'{n} unknown sigma',mine_custom:'Custom',mine_duplicates:'{n} duplicate identities',mine_unknown:'unknown',cl_none:'no edges'},
    fill:(t,o)=>String(t||'').replace(/\{(\w+)\}/g,(_,k)=>o[k]??''),escape:s=>String(s),ramp:x=>'hsl('+270*(1-Math.max(0,Math.min(1,x)))+',85%,52%)',modelKey:()=> 'frdm',pass:()=>true,memo:{clear(){}},drawStats(){},modelFailure(){},
    window:{ZGChartUserData:UD,ZGChartTypedData:TD,ZGChartExport:E},document:{documentElement:{lang:'en'},baseURI:'https://example.test/lab/',createElement:()=>new Control()},URL,fetch:async()=>{throw Error('Unexpected example fetch before opt-in');},key:(z,n)=>z*1000+n,chain:null,pin:null,hover:null,chainInput:n=>get('nc-'+n),pq:{value:'mine',onchange(){}},PQ:{mine:['My data',()=>null,'counts']},plotChain(){},loads:[],allRows(){return ctx.rows.concat(ctx.src==='ame'?[]:ctx.extraRows);},loadModels:()=>Promise.resolve(),loadAux:name=>{ctx.loads.push(name);return Promise.resolve().then(()=>{ctx.AUX[name]=true;ctx.rows=[{value:-800},{value:0},{value:1450}];});}
  };
  const numerical={label:'ME',v:r=>r.value,lo:-30,hi:30};
  ctx.MODES={decay:{label:'decay',f:()=> '#111'},precb:{label:'precision',precision:true,v:r=>ctx.precisionStatus(r)===null?r[4]:null,lo:0,hi:1000,u:'keV',staticRange:true},me:numerical,
    hl:{label:'Half-life',v:r=>r.value,lo:-9,hi:20,u:'log₁₀(s)',staticRange:true},
    dme:{...numerical,label:'precision',rng:['0.001 keV','1 MeV'],lo:-3,hi:3},dame16:{...numerical,label:'edition',v:r=>ctx.AUX.ed?r.value:null,auto:true,div:true,aux:'ed'},beta2:{...numerical,label:'model',div:true,lo:-.3,hi:.4},mine:{...numerical,label:'mine',user:true,lo:0,hi:1}};
  if(initial==='precb'){ctx.classOn=true;ctx.classMethod='manual';ctx.classText='0.1, 1, 2, 5, 10, 50, 100, 200';get('nc-classes').checked=true;get('nc-class-method').value='manual';get('nc-class-edges').value=ctx.classText;ctx.rows=[[50,50,'Sn',-1,.03],[50,51,'Sn',-2,.3],[50,52,'Sn',-3,3],[50,53,'Sn',-4,30],[50,54,'Sn',-5,300],[50,55,'Sn',-6,30,1],[50,56,'Sn',null,null]];}
  ctx.draw=()=>{ctx.painted=ctx.rows.map(r=>ctx.colour(r));};ctx.redraw=ctx.draw;
  vm.createContext(ctx);
  vm.runInContext(cut('  const autoCache = new Map();','  const pick =')+'\n'+cut('  const figureEdges=','  /* ---------- drawing')+'\n'+cut('  const rngUnit =','  const darkHex =')+'\n'+(source.includes('  function conUnit(m){')?cut('  function conUnit(m){','  function conLegendHeader()'):'')+'\n'+cut('  function changeColourMode()','  /* ---- parity filters')+'\n'+cut('  /* ---- divided colour bar (','  if (msel) msel.onchange')+'\nthis.colour=colour;this.bounds=bounds;this.colourGradient=colourGradient;this.syncColourControls=syncColourControls;',vm.createContext(Object.assign(ctx,{syncClassControls:()=>{},syncRangeControls:()=>{},syncColourControls:()=>{ctx.syncClassControls();ctx.syncRangeControls();}})));
  return {ctx,get,legend,canvas,setMode(name,direct=false){ctx.sel.value=name;if(direct)ctx.sel.onchange();else ctx.sel.fire('change');}};
}

test('fresh overlay defaults enable only N = Z and magic-number geometry',()=>{
  const overlays=[...template.matchAll(/<input\b[^>]*data-(drip|opt|path)="([^"]+)"[^>]*>/g)];
  assert.equal(overlays.length,8);
  assert.deepEqual(overlays.filter(m=>/\schecked(?:\s|>)/.test(m[0])).map(m=>m[2]),['nz','magic']);
  assert.match(template, /name="nc-classes"[^>]*checked/);
  assert.doesNotMatch(source,/data-(?:drip|path)[^\n]{0,50}\.checked\s*=\s*(?:true|false)/);
});

test('dropdown and direct mode callback both enable numerical controls and clear old isolation',()=>{
  for(const direct of [false,true]){
    const h=harness();assert.equal(h.get('nc-classes').disabled,true);assert.equal(h.get('.nc-class-note').textContent,'Fixed colours');assert.equal(h.get('.nc-range-note').textContent,'Choose a numerical quantity');
    h.ctx.isolate.add(2);h.ctx.isolateMode='decay';h.setMode('me',direct);
    assert.equal(h.get('nc-classes').disabled,false);assert.equal(h.get('nc-range-manual').disabled,false);assert.equal(h.get('nc-range-min').disabled,true);assert.equal(h.ctx.isolate.size,0);
    h.get('nc-classes').checked=true;h.get('nc-classes').fire('change');
    assert.equal(h.get('nc-class-n').disabled,false);assert.equal(h.ctx.classState.edges.length,8);assert.match(h.legend.innerHTML,/data-class="8"/);
    h.setMode('decay',direct);assert.equal(h.get('nc-classes').disabled,true);assert.equal(h.get('nc-class-method').disabled,true);assert.equal(h.get('nc-range-manual').disabled,true);
    h.setMode('me',direct);assert.equal(h.get('nc-class-method').disabled,false);
  }
});

test('manual range checkbox controls fields, rejects invalid edits and restores automatic bounds',()=>{
  const h=harness();h.setMode('me');
  const on=h.get('nc-range-manual'),lo=h.get('nc-range-min'),hi=h.get('nc-range-max');
  assert.equal(lo.disabled,true);assert.equal(lo.value,'-10');on.checked=true;on.fire('change');assert.equal(lo.disabled,false);
  lo.value='-10';hi.value='90';lo.fire('input');assert.deepEqual({...h.ctx.manualRange},{lo:-10,hi:90});
  const before=h.ctx.painted.slice();hi.value='-20';hi.fire('input');assert.deepEqual({...h.ctx.manualRange},{lo:-10,hi:90});assert.deepEqual(h.ctx.painted,before);assert.equal(hi.attrs['aria-invalid'],'true');assert.ok(hi.validationMessage);
  hi.value='100';hi.fire('input');assert.equal(hi.validationMessage,'');assert.equal(hi.attrs['aria-invalid'],undefined);
  on.checked=false;on.fire('change');assert.equal(h.ctx.manualRange,null);assert.equal(lo.disabled,true);assert.equal(lo.value,'-10');assert.equal(hi.value,'90');
  lo.value='-999';lo.fire('input');assert.equal(h.ctx.manualRange,null);
});

test('manual ranges recolour actual cells and are restored for each numerical quantity',()=>{
 const h=harness();
 // The default Decay mode is categorical: numeric bounds cannot represent a
 // colour scale. The UI must explain and provide a direct numeric-mode switch.
 assert.equal(h.get('nc-range-manual').disabled,true);
 assert.equal(h.get('[data-nc="range-numeric"]').hidden,false);
 assert.equal(h.get('.nc-range-note').attrs['data-range-state'],'categorical');
 h.get('[data-nc="range-numeric"]').onclick();
 assert.equal(h.ctx.mode,'me');
 assert.equal(h.get('[data-nc="range-numeric"]').hidden,true);
 const automatic=h.ctx.colour({value:4});
 const chk=h.get('nc-range-manual');
 chk.checked=true;chk.fire('change');
 h.get('nc-range-min').value='-2';h.get('nc-range-max').value='6';
 h.get('nc-range-max').fire('input');
 assert.equal(h.get('.nc-range-note').attrs['data-range-state'],'manual');
 assert.deepEqual({...h.ctx.manualRange},{lo:-2,hi:6});
 assert.notEqual(h.ctx.colour({value:4}),automatic,'Actual cell colour must change');
 assert.equal(h.get('.nc-range-note').attrs['data-range-lo'],'-2');
 assert.equal(h.get('.nc-range-note').attrs['data-range-hi'],'6');
 assert.match(h.get('.nc-range-note').textContent,/clipped/);
 h.setMode('dme',true);
 assert.equal(h.get('nc-range-manual').checked,false);
 h.get('nc-range-manual').checked=true;h.get('nc-range-manual').fire('change');
 h.get('nc-range-min').value='-1';h.get('nc-range-max').value='1';
 h.get('nc-range-max').fire('input');
 h.setMode('me',true);
 assert.equal(h.get('nc-range-manual').checked,true);
 assert.equal(h.get('nc-range-min').value,'-2');
 assert.equal(h.get('nc-range-max').value,'6');
 assert.deepEqual({...h.ctx.manualRange},{lo:-2,hi:6});
 h.get('nc-range-manual').checked=false;h.get('nc-range-manual').fire('change');
 h.setMode('dme',true);h.setMode('me',true);
 assert.equal(h.get('nc-range-manual').checked,false,'Cleared range must not return');
});

test('manual range and classes are exclusive, and class edits update legend and cells together',()=>{
  const h=harness();h.setMode('me');h.get('nc-classes').checked=true;h.get('nc-classes').fire('change');
  h.get('nc-range-manual').checked=true;h.get('nc-range-manual').fire('change');h.get('nc-range-min').value='-10';h.get('nc-range-max').value='90';h.get('nc-range-max').fire('input');
  assert.equal(h.ctx.classState,null);assert.equal(h.ctx.classOn,false);assert.equal(h.get('nc-classes').checked,false);
  assert.deepEqual({...h.ctx.manualRange},{lo:-10,hi:90});assert.match(h.legend.innerHTML,/linear-gradient/);
  h.get('nc-classes').checked=true;h.get('nc-classes').fire('change');
  assert.equal(h.ctx.manualRange,null);assert.equal(h.get('nc-range-manual').checked,false);assert.equal(h.get('nc-range-min').disabled,true);
  assert.ok(h.ctx.classState.edges[0]>-10&&h.ctx.classState.edges.at(-1)<90);assert.ok(h.legend.innerHTML.includes(h.ctx.colour({value:10})));
  h.get('nc-class-method').value='manual';h.get('nc-class-method').fire('change');assert.equal(h.get('nc-class-edges').disabled,false);assert.equal(h.get('nc-class-n').disabled,true);
  h.get('nc-class-edges').value='-5, 5, 50';h.get('nc-class-edges').fire('input');assert.deepEqual([...h.ctx.classState.edges],[-5,5,50]);assert.equal(h.ctx.colour({value:6}),h.ctx.colour({value:49}));
  h.get('nc-class-method').value='quantile';h.get('nc-class-method').fire('change');assert.equal(h.get('nc-class-edges').disabled,true);assert.ok(h.ctx.classState.edges.length>0);
  h.get('nc-classes').checked=false;h.get('nc-classes').fire('change');assert.match(h.legend.innerHTML,/linear-gradient/);assert.notEqual(h.ctx.colour({value:6}),h.ctx.colour({value:49}));
});

test('half-life logarithmic colour bounds are manually editable without altering stable/unknown nuclei',()=>{
 const h=harness();
 h.setMode('hl',true);
 assert.equal(h.get('nc-range-manual').disabled,false);
 assert.equal(h.get('nc-range-min').value,'-9');
 assert.equal(h.get('nc-range-max').value,'20');
 assert.match(h.get('.nc-range-note').textContent,/log₁₀\(s\)/);
 const unchangedStable=h.ctx.colour([0,0,'',0,0,0,99]);
 const unchangedUnknown=h.ctx.colour([0,0,'',0,0,0,-99]);
 assert.equal(unchangedStable,'#111827');assert.equal(unchangedUnknown,'#e2e8f0');
 const before=h.ctx.colour({value:2});
 const chk=h.get('nc-range-manual');chk.checked=true;chk.fire('change');
 h.get('nc-range-min').value='-6';h.get('nc-range-max').value='3';
 h.get('nc-range-max').fire('input');
 assert.notEqual(h.ctx.colour({value:2}),before);
 assert.equal(h.ctx.colour([0,0,'',0,0,0,99]),unchangedStable);
 assert.equal(h.ctx.colour([0,0,'',0,0,0,-99]),unchangedUnknown);
});
test('invalid manual class boundaries never silently change chart colours',()=>{
 const h=harness();h.setMode('me');const on=h.get('nc-classes');
 on.checked=true;on.fire('change');h.get('nc-class-method').value='manual';
 h.get('nc-class-method').fire('change');
 const field=h.get('nc-class-edges');
 assert.equal(field.hidden,false,'Empty manual edges must leave an editable field');
 assert.equal(field.attrs['aria-invalid'],'true');
 field.value='-5, 5, 50';field.fire('input');
 assert.equal(field.attrs['aria-invalid'],undefined);
 const color=h.ctx.colour({value:6});
 assert.deepEqual([...h.ctx.classState.edges],[-5,5,50]);
 for(const invalid of ['-5, broken, 50','5, -5, 50','5, 5, 50','Infinity, 20','',Array.from({length:21},(_,i)=>i).join(',')]){
  field.value=invalid;field.fire('input');
  assert.equal(field.attrs['aria-invalid'],'true',invalid);
  assert.ok(field.validationMessage,invalid);
  assert.equal(h.ctx.colour({value:6}),color,'Old valid colour scale must remain on invalid entry');
  assert.deepEqual([...h.ctx.classState.edges],[-5,5,50]);
 }
 field.value='-10, 0, 10';field.fire('input');
 assert.equal(field.attrs['aria-invalid'],undefined);
 assert.deepEqual([...h.ctx.classState.edges],[-10,0,10]);
 h.setMode('dme',true);on.checked=true;on.fire('change');
 h.get('nc-class-method').value='manual';h.get('nc-class-method').fire('change');
 field.value='0, 1, 100';field.fire('input');
 assert.equal(field.attrs['aria-invalid'],'true','Logarithmic physical-unit edges must be >0');
 field.value='0.01, 1, 100';field.fire('input');
 assert.equal(field.attrs['aria-invalid'],undefined);
 assert.deepEqual([...h.ctx.classState.edges],[-2,0,2]);
});
test('AME edition asynchronous range refill, model and logarithmic modes stay coherent',async()=>{
  const h=harness();h.setMode('dame16',true);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.get('nc-range-min').value,'-800');assert.equal(h.get('nc-range-max').value,'1450');
  h.get('nc-classes').checked=true;h.get('nc-classes').fire('change');assert.equal(h.get('nc-class-scheme').disabled,true);assert.equal(h.ctx.classState.edges.length,8);
  h.setMode('beta2',true);assert.equal(h.get('nc-range-min').value,'-800');assert.equal(h.get('nc-range-max').value,'1450');
  h.setMode('dme',true);assert.match(h.get('.nc-range-note').textContent,/log10/);h.get('nc-class-method').value='manual';h.get('nc-class-method').fire('change');h.get('nc-class-edges').value='0.1,1,100';h.get('nc-class-edges').fire('input');assert.deepEqual([...h.ctx.classState.edges],[-1,0,2]);
});

test('own-table Apply enters the numeric mode through the same control synchronization',()=>{
  const h=harness();h.ctx.rows=[[20,28],[20,30]];h.ctx.MODES.mine.v=r=>h.ctx.USER.map.get(h.ctx.key(r[0],r[1]));h.get('nc-mine-text').value='Z,N,value\n20,28,3\n20,30,7';h.get('[data-nc="mine-apply"]').onclick();
  assert.equal(h.ctx.mode,'mine');assert.equal(h.get('nc-classes').disabled,false);assert.equal(h.get('nc-range-manual').disabled,false);assert.equal(h.get('nc-range-min').value,'3');assert.equal(h.get('nc-range-max').value,'7');
});

test('asymmetric signed legend places zero where the cell colour function does',()=>{
  const h=harness();h.ctx.AUX.ed=true;h.setMode('dame16');h.ctx.manualRange={lo:-10,hi:90};
  const gradient=h.ctx.colourGradient(h.ctx.MODES.dame16);assert.match(gradient,/hsl\(0,80%,96%\) 10%/);assert.notEqual(h.ctx.colour({value:-10}),h.ctx.colour({value:90}));
  vm.runInContext(cut('  function exportColorKey(){','  root.querySelector("[data-nc=png]")'),h.ctx);
  const exported=h.ctx.exportColorKey();
  assert.equal(exported.bar.zero,.1);
  assert.equal(exported.bar.stops.find(([t])=>t===.1)[1],h.ctx.colour({value:0}));
  assert.equal(exported.bar.stops[0][1],h.ctx.colour({value:-10}));
  assert.equal(exported.bar.stops.at(-1)[1],h.ctx.colour({value:90}));
  assert.match(source,/draw\(ctx,o\.width,h,sc\)/); // PNG reuses the exact cell renderer at unchanged chart height.
  h.get('nc-classes').checked=true;h.get('nc-classes').fire('change');
  const classified=h.ctx.exportColorKey();assert.equal(classified.bar,undefined);
  assert.deepEqual(Array.from(classified.items.slice(0,-1),item=>item[0]),Array.from(h.ctx.classState.centres,v=>h.ctx.colourOfValue(h.ctx.MODES.dame16,v)));
});

test('disabled range explanations exist in every supported language',()=>{
  const labels=fs.readFileSync(path.join(__dirname,'../data/nuclide_chart_labels.yaml'),'utf8');
  for(const lang of ['en','zh','fi','de','ja','fr']){const section=labels.split('\n'+lang+':')[1];assert.ok(section,lang);const p=section.split(/\n[a-z]{2}:/)[0];for(const key of ['range_off_mode','range_active','range_auto_info','range_clip','range_choose_numeric'])assert.match(p,new RegExp(key+': .+'));}
});

test('full-data and opt-in percentile buttons keep finite spans and show the chosen override',()=>{
  const h=harness();h.setMode('me');h.get('[data-nc="range-auto"]').onclick();
  assert.ok(h.ctx.manualRange.lo>-10 && h.ctx.manualRange.hi<90);assert.equal(h.get('nc-range-manual').checked,true);
  h.get('[data-nc="range-full"]').onclick();assert.deepEqual({...h.ctx.manualRange},{lo:-10,hi:90});
  h.ctx.rows=[{value:4},{value:4}];h.get('[data-nc="range-full"]').onclick();assert.ok(h.ctx.manualRange.lo<4&&h.ctx.manualRange.hi>4);assert.equal(h.get('nc-range-min').disabled,false);
});

test('automatic numeric range respects selected visible filter, not hidden nuclei',()=>{
 const h=harness();
 h.ctx.rows=[{value:-40,display:true},{value:5,display:true},{value:500,display:false}];
 h.ctx.pass=r=>r.display;
 h.setMode('me',true);
 assert.ok(Number(h.get('nc-range-min').value)<=-40);
 assert.ok(Number(h.get('nc-range-max').value)<500);
 assert.ok(h.ctx.bounds(h.ctx.MODES.me).hi===5,'Filtered-away outlier must not set colour scale');
});
test('random selection is safe when parity and mass filters leave no candidates',()=>{
  const control=new Control();let zooms=0;
  const ctx={root:{querySelector:()=>control},rows:[],pass:()=>true,pin:null,selectedState:'old',search:{setCustomValidity(){}},resetChainForJump(r){assert.equal(r,ctx.pin)},revealChart(){ctx.revealed=true},zoomTo(){zooms++;},showCard(){},plotChain(){},Math};
  vm.runInNewContext(cut('  root.querySelector("[data-nc=random]").onclick','  sel.innerHTML ='),ctx);
  control.onclick();assert.equal(zooms,0);assert.equal(ctx.pin,null);
  ctx.rows=[[20,28,'Ca']];control.onclick();assert.equal(zooms,1);assert.equal(ctx.pin[2],'Ca');assert.equal(ctx.search.value,'48Ca');assert.equal(ctx.selectedState,null);assert.ok(ctx.revealed);
});

test('unchecked overlay paths stay lazy, failed loading reports an error and overlay feedback updates',async()=>{
  const overlay=new Control(),status=new Control();let loads=0,errors=0,draws=0;
  overlay.querySelectorAll=()=>[];
  const root={querySelector(selector){return selector==='[data-nc-overlay-feedback]'?status:null;}};
  const ctx={ovl:overlay,root,rows:[],src:'ame',document:{documentElement:{lang:'en'}},
    PATHS:{},loadIndex(){loads++;return Promise.reject(Error('offline'));},
    modelFailure(){errors++;},draw(){draws++;}};
  vm.runInNewContext(cut('  const ovlFeedback=root.querySelector','  fsel.innerHTML ='),ctx);
  const cb=new Control();cb.dataset.path='r';cb.closest=()=>cb;
  overlay.listeners.change[0]({target:cb});assert.equal(loads,0);
  cb.checked=true;overlay.listeners.change[0]({target:cb});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(loads,1);assert.equal(errors,1);assert.equal(draws,2);
  assert.match(status.textContent,/Reference paths unavailable/);
});

test('automatic bound labels and manual prefill round outwards, preserving extrema',()=>{
  const h=harness();h.ctx.rows=[{value:-0.123456789},{value:1.23456789}];h.setMode('me');
  assert.ok(Number(h.get('nc-range-min').value)<=-0.123456789);assert.ok(Number(h.get('nc-range-max').value)>=1.23456789);
  h.get('nc-range-manual').checked=true;h.get('nc-range-manual').fire('change');assert.ok(h.ctx.manualRange.lo<=-0.123456789);assert.ok(h.ctx.manualRange.hi>=1.23456789);
});

test('default precision classes are editable in keV, with nine classes and explicit special values',()=>{
 const h=harness('precb');h.ctx.drawLegend?.();h.setMode('precb');
 assert.equal(h.get('nc-classes').disabled,false);assert.equal(h.get('nc-classes').checked,true);
 assert.equal(h.get('nc-range-manual').disabled,false);assert.equal(h.get('nc-class-edges').disabled,false);
 assert.equal(h.ctx.classState.edges.length,8);assert.match(h.legend.innerHTML,/data-class="extrap"/);
 assert.equal(h.ctx.colour(h.ctx.rows[5]),'#d946ef');assert.equal(h.ctx.colour(h.ctx.rows[6]),'#e5e7eb');
 const before=h.ctx.painted.slice();
 h.get('nc-class-edges').value='0.01, 0.02, 0.05, 0.1, 1, 10, 50, 100';h.get('nc-class-edges').fire('input');
 assert.equal(h.ctx.classState.edges.length,8);assert.notDeepEqual(h.ctx.painted,before);
 h.get('nc-range-manual').checked=true;h.get('nc-range-manual').fire('change');
 h.get('nc-range-max').value='1';h.get('nc-range-max').fire('input');assert.equal(h.ctx.manualRange.hi,1);
 h.setMode('me');assert.equal(h.get('nc-class-method').value,'equal');
 h.setMode('precb');assert.equal(h.get('nc-class-method').value,'manual');assert.equal(h.get('nc-class-edges').value,'0.01, 0.02, 0.05, 0.1, 1, 10, 50, 100');
 assert.equal(h.get('nc-range-max').value,'1');
});

test('all nine requested precision classes have distinct default colours, including >200 keV',()=>{
 const h=harness('precb');h.setMode('precb');
 const values=[.05,.5,1.5,3,7,30,75,150,300];
 const colours=values.map(v=>h.ctx.colour([50,50,'Sn',-1,v]));
 assert.equal(new Set(colours).size,9);
 assert.equal(h.ctx.colour([50,50,'Sn',-1,200]),colours[7]);
 assert.notEqual(h.ctx.colour([50,50,'Sn',-1,200.01]),colours[7]);
 for(const c of colours)assert.ok(h.legend.innerHTML.includes(c));
 vm.runInContext(cut('  function exportColorKey(){','  function exportOverlayKey(){'),h.ctx);
 assert.deepEqual(Array.from(h.ctx.exportColorKey().items.slice(0,9),p=>p[0]),colours);
});

test('official Fig.1 uses exact lower-inclusive boundaries and distinct publication palette',()=>{
 const h=harness('precb');h.setMode('precb');
 h.get('nc-precision-preset').value='paper';h.get('nc-precision-preset').fire('change');
 assert.deepEqual([...h.ctx.classState.edges],[1,2,4,12,60,200]);
 assert.equal(h.get('nc-class-n').value,'7');
 assert.equal(h.get('nc-range-manual').disabled,true);
 assert.equal(h.get('.nc-range-note').attrs['data-range-state'],'publication-preset');
 assert.equal(h.ctx.colour([50,50,'Sn',-1,.999]),'#000000');
 assert.equal(h.ctx.colour([50,50,'Sn',-1,1]),'#800080');
 assert.equal(h.ctx.colour([50,50,'Sn',-1,200]),'#a00020');
 assert.equal(h.ctx.colour([50,50,'Sn',-1,1,1]),'#ff0000');
 assert.match(h.legend.innerHTML,/≥ 200 keV/);
 vm.runInNewContext(cut('  function exportColorKey(){','  function exportOverlayKey(){'),h.ctx);
 assert.deepEqual(Array.from(h.ctx.exportColorKey().items.slice(0,7),p=>p[0]),['#000000','#800080','#0000ff','#008000','#ffff00','#ffa500','#a00020']);
 const editor=h.get('nc-class-edges');assert.equal(editor.disabled,false);
 editor.value='0.5, 2, 4, 12, 60, 200';editor.fire('input');
 assert.equal(h.ctx.colour([50,50,'Sn',-1,.5]),'#800080');
 editor.value='1, 1';editor.fire('input');assert.equal(h.ctx.classState.edges[0],.5);
 editor.value='1, 2, 3';editor.fire('input');assert.equal(h.ctx.classState.edges.length,3);
 h.get('nc-precision-preset').value='custom';h.get('nc-precision-preset').fire('change');
 assert.equal(h.ctx.classState.edges.length,8);assert.equal(h.get('nc-class-edges').disabled,false);
});
test('state bibliography preserves raw cutoff and reference and does not invent missing references',()=>{
 const ctx={};vm.runInNewContext(cut('  function nuclearReferenceFields(','  function nuclearReferenceHTML('),ctx);
 assert.equal(ctx.nuclearReferenceFields({ensdf_year:'99',reference:'',source_line:1},'2026').cutoff,1999);
 assert.equal(ctx.nuclearReferenceFields({ensdf_year:'19',reference:'24St06 TD'},'2026').reference,'24St06 TD');
 assert.equal(ctx.nuclearReferenceFields({},'2026').cutoff,null);
});


test('N/Z scale draws unsigned, aligned integers without dash-like tick strokes and can be hidden',()=>{
  const enabled={checked:true};
  const ctx={root:{querySelector:s=>s==='[name=nc-axis-scale]'?enabled:null},ink:'#222'};
  vm.runInNewContext(cut('  function chartAxisTicks(',source.includes('  const conLegendModes=')?'  const conLegendModes=':'  function draw(c = g,')+'\nthis.axes=drawChartAxes;',ctx);
  const calls=[],canvas={save(){},restore(){},fillText(value,x,y){calls.push({value,x,y,align:this.textAlign,baseline:this.textBaseline});},
    beginPath(){assert.fail('Axis numbers must not draw dash-like ticks');}};
  const v={s:4,x:10,y:10};
  ctx.axes(canvas,v,500,500,1);
  assert.ok(calls.some(p=>p.value==='100'&&p.align==='right'));
  assert.ok(calls.some(p=>p.value==='100'&&p.align==='center'));
  for(const p of calls){
    assert.match(p.value,/^(0|[1-9]\d*)$/);
    const n=Number(p.value);
    if(p.align==='right'){
      assert.equal(p.x,28);assert.equal(p.y,500-v.y-(n+.5)*v.s);assert.equal(p.baseline,'middle');
    }else{
      assert.equal(p.x,v.x+(n+.5)*v.s);assert.equal(p.y,495);assert.equal(p.baseline,'bottom');
    }
  }
  const screen=calls.splice(0);
  ctx.axes(canvas,{s:8,x:20,y:20},1000,1000,2);
  assert.deepEqual(calls,screen.map(p=>({...p,x:p.x*2,y:p.y*2})));
  calls.length=0;enabled.checked=false;ctx.axes(canvas,v,500,500,1);
  assert.equal(calls.length,0);
  const controls=[...template.matchAll(/<input\b[^>]*name="nc-axis-scale"[^>]*>/g)];
  assert.equal(controls.length,1);assert.match(controls[0][0],/\schecked(?:\s|>)/);
  assert.ok(template.indexOf('data-nc="fit"')<controls[0].index&&controls[0].index<template.indexOf('data-nc="random"'));
});


test('fixed NUBASE2026 Figure 1 citation survives both data editions in all six languages',()=>{
  const yaml=fs.readFileSync(path.join(__dirname,'../data/nuclide_chart_labels.yaml'),'utf8');
  const sections=yaml.split(/^(en|zh|fi|de|ja|fr):\s*$/m);
  const seen=[];
  for(let i=1;i<sections.length;i+=2){
    const lang=sections[i], block=sections[i+1];
    const label=key=>{
      const match=block.match(new RegExp('^  '+key+': (".*")$','m'));
      assert.ok(match,lang+' '+key);
      return JSON.parse(match[1]);
    };
    const fixed={precision_paper:label('precision_paper'),precision_paper_note:label('precision_paper_note'),m_dame20:label('m_dame20')};
    for(const evaluationYear of ['2020','2026']){
      const T={...fixed,active:'AME2020 / NUBASE2020'};
      vm.runInNewContext(cut('  for(const key of Object.keys(T)){','  // Hugo renders'),{T,evaluationYear});
      for(const [key,value] of Object.entries(fixed))assert.equal(T[key],value,lang+' '+evaluationYear+' '+key);
      assert.match(T.precision_paper_note,/NUBASE2026/);
      assert.equal(T.active,'AME'+evaluationYear+' / NUBASE'+evaluationYear);
    }
    seen.push(lang);
  }
  assert.deepEqual(seen,['en','zh','fi','de','ja','fr']);
});


test('unchecked example selector starts disabled and manual import remains available',()=>{
 const h=harness();
 assert.equal(h.get('nc-mine-use-examples').checked,false);
 assert.equal(h.get('nc-mine-example').disabled,true);
 assert.equal(h.get('[data-nc=mine-example-load]').disabled,true);
 assert.equal(h.get('nc-mine-file').disabled,false);
 assert.equal(h.get('nc-mine-text').readOnly,false);
});

test('six language labels and isomer legend remain compact',()=>{
 const labels=fs.readFileSync(path.join(__dirname,'../data/nuclide_chart_labels.yaml'),'utf8');
 const lines=labels.match(/^  m_(?:spinb|precb): .+$/gm);
 assert.equal(lines.length,12);
 for(const line of lines)assert.doesNotMatch(line,/\((?:classes|Klassen|luokat)\)|（(?:分类|クラス)）/);
 assert.doesNotMatch(source,/conStateNote\(/);
});

test('live percentile scale, manual lock and independent quantity restore',()=>{
  const h=harness();h.setMode('me');
  h.ctx.rows=Array.from({length:101},(_,value)=>({value}));
  const note=h.get('.nc-range-note');
  const pick=key=>note.buttons.find(b=>b.dataset.liveScale===key).onclick();
  pick('robust');
  assert.match(note.textContent,/4\/101/);
  pick('lock');
  assert.equal(h.get('nc-range-min').value,'2');
  assert.equal(h.get('nc-range-max').value,'98');
  h.setMode('hl');assert.equal(h.get('nc-range-manual').checked,false);
  h.setMode('me');assert.equal(h.get('nc-range-manual').checked,true);
  pick('full');assert.equal(h.get('nc-range-manual').checked,false);
  assert.match(note.textContent,/0\/101/);
});
