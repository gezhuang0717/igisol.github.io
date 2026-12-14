const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('static/js/nuclide-chart.js','utf8');
const markup=fs.readFileSync('layouts/_shortcodes/nuclide-chart.html','utf8');
test('only N = Z and magic-number overlays default on and touch search is visible',()=>{
 const boxes=[...markup.matchAll(/<input type="checkbox" data-(?:drip|opt|path)="(sn|s2n|sp|s2p|nz|magic|r|rp)"[^>]*>/g)];
 assert.equal(boxes.length,8);assert.deepEqual(boxes.filter(b=>/\bchecked\b/.test(b[0])).map(b=>b[1]),['nz','magic']);
 assert.match(markup,/data-nc="search-zoom"/);assert.match(markup,/enterkeyhint="search"/);
});
test('resize preserves chart centre and scale; pinch anchors same nuclear coordinates',()=>{
 const ctx={};vm.runInNewContext(source.slice(source.indexOf('  function chartZoomAt('),source.indexOf('  let chartFitted=')),ctx);
 const v={s:20,x:-800,y:-600},n=ctx.chartResizeView(v,360,180,360,420);
 assert.equal(n.s,20);assert.equal(n.x,v.x);assert.equal(n.y,v.y+120);
 const x=130,y=90,h=420,z=ctx.chartZoomAt(n,40,x,y,h);
 assert.equal((x-n.x)/n.s,(x-z.x)/z.s);
 assert.equal((h-y-n.y)/n.s,(h-y-z.y)/z.s);
});
test('solid drip boundaries precede dashed boundaries so coincident lines remain distinguishable',()=>{
 assert.match(source,/\.sort\(\(a,b\)=>DRIP\[a\.dataset\.drip\]\[1\]\.length-DRIP\[b\.dataset\.drip\]\[1\]\.length\)/);
});
test('search button and Enter execute the same handler; invalid input never changes selection',()=>{
 const begin=source.indexOf('  function resetChainForJump(r)'),end=source.indexOf('  /* canvases follow',begin);
 const listeners={},btn={},r=[50,50,'Sn'],search={value:'100Sn',setCustomValidity(v){this.error=v},reportValidity(){this.reported=true},blur(){this.blurred=true},focus(){},addEventListener(k,f){listeners[k]=f}};
 const range={checked:true},rangePanel={hidden:false};
 const controls={range,'exp-filter':{value:'affected'},'max-sigma':{value:'0.001'},xscale:{value:'manual'},yscale:{value:'manual'}}; for(const axis of ['x0','x1','y0','y1'])controls['axis-'+axis]={value:'47'}; const ctx={gateAllows:()=>true,chainInput(name){assert.ok(controls[name],name);return controls[name];},pq:{value:'me'},USER:{typed:null},chartReady:true,catalog:{resolve(q){if(q==='bad')throw Error('not found');return {atoms:[{count:1,state:{id:'sn',Z:50,N:50}}]}}},lookupDisplayState(c,q){if(q==='bad')throw Error('not found');return {id:'sn',Z:50,N:50};},search,root:{querySelector(sel){if(sel==='.nc-prange-in')return rangePanel;return {addEventListener(k,f){btn[k]=f}}}},M:new Map([[50050,r]]),key:(z,n)=>z*1000+n,T:{notfound:'not found'},view:{s:1},pin:null,selectedState:null,zoomTo(...a){ctx.zoom=a},showCard(){},plotChain(){},cv:{getBoundingClientRect(){return {width:ctx.width}},focus(options){ctx.focused=options},scrollIntoView(options){ctx.scrolled=true;ctx.scrollOptions=options}}};
 vm.runInNewContext(source.slice(begin,end),ctx);
 for(const width of [320,390,800,1200,1600]){
  ctx.width=width;ctx.scrolled=false;range.checked=true;rangePanel.hidden=false;search.value='100Sn';assert.equal(btn.click(),true);assert.equal(controls['axis-x0'].value,'');assert.equal(ctx.pin,r);assert.equal(ctx.zoom[3],true);assert.ok(search.blurred&&ctx.scrolled);assert.equal(ctx.scrollOptions.block,'start');assert.equal(ctx.focused.preventScroll,true);assert.equal(range.checked,false);assert.equal(rangePanel.hidden,true);
  ctx.scrolled=false;let prevented=false;listeners.keydown({key:'Enter',preventDefault(){prevented=true}});assert.ok(prevented&&ctx.scrolled);assert.equal(ctx.pin,r);
 }
 ctx.scrolled=false;search.value='bad';assert.equal(btn.click(),false);assert.equal(ctx.pin,r);assert.ok(search.reported);assert.equal(ctx.scrolled,false);
 ctx.scrolled=false;search.value='';assert.equal(btn.click(),true);assert.ok(ctx.scrolled);
});

test('zoom controls and whole chart reveal canvas without changing zoom factor; do nothing before ready',()=>{
 const zoom=source.split('\n').find(l=>l.trim().startsWith('const zoomBy='));
 const handlers=source.split('\n').filter(l=>/root\.querySelector\("\[data-nc=(in|out|fit)\]"\)\.onclick/.test(l));
 assert.ok(zoom);assert.equal(handlers.length,3);
 const btn={},calls=[];const ctx={chartReady:true,anim:0,chartFitted:true,view:{s:10},pin:{id:1},W:()=>1000,H:()=>600,cancelAnimationFrame(){},chartZoomAt(v,s,x,y,h){calls.push(['zoom',s,x,y,h]);return {s};},draw(){calls.push(['draw'])},revealChart(){calls.push(['reveal'])},showCard(r){calls.push(['card',r])},fit(){calls.push(['fit'])},root:{querySelector(s){return btn[s]||=( {} )}}};
 vm.runInNewContext([zoom,...handlers].join('\n'),ctx);
 btn['[data-nc=in]'].onclick();assert.deepEqual(calls.splice(0),[['zoom',14,500,300,600],['draw'],['reveal']]);
 btn['[data-nc=out]'].onclick();assert.ok(Math.abs(ctx.view.s-10)<1e-12);assert.equal(calls.at(-1)[0],'reveal');calls.length=0;
 btn['[data-nc=fit]'].onclick();assert.equal(ctx.pin,null);assert.deepEqual(calls.splice(0),[['card',null],['fit'],['reveal']]);
 ctx.chartReady=false;for(const b of Object.values(btn))b.onclick();assert.equal(calls.length,0);
});

test('periodic and random navigation obey the renderer visibility without selecting dimmed exclusions',()=>{
 const begin=source.indexOf('  function navigationCandidate(r)'),end=source.indexOf('  function buildPT()',begin);
 assert.ok(begin>=0&&end>begin);
 const CP=require('../static/js/chain-plot.js'),r=Object.assign([50,70,'Sn'],{class:'a',coverage:'available'});
 const ctx={CP,mode:'me',isolation:null,background:true,showMissing:true,USER:{map:new Map()},key:(z,n)=>z*1000+n,activeIso(){return ctx.isolation},pass:x=>x.allowed!==false,classOf:x=>x.class,chartCoverageClass:x=>x.coverage,backgroundOn:()=>ctx.background,missingOn:()=>ctx.showMissing};
 vm.runInNewContext(source.slice(begin,end),ctx);
 const eligible=()=>ctx.navigationCandidate(r);
 assert.equal(eligible(),true);
 r.allowed=false;assert.equal(eligible(),false);r.allowed=true;
 ctx.isolation=new Set(['b']);assert.equal(eligible(),false);
 ctx.isolation=new Set(['a']);assert.equal(eligible(),true);ctx.isolation=null;
 r.coverage='missing';ctx.showMissing=false;assert.equal(eligible(),false);
 ctx.showMissing=true;assert.equal(eligible(),true);r.coverage='available';
 ctx.mode='mine';ctx.background=false;assert.equal(eligible(),false);
 ctx.USER.map.set(50070,0);assert.equal(eligible(),true);
 ctx.USER.map.clear();ctx.background=true;ctx.showMissing=false;assert.equal(eligible(),false);
 ctx.showMissing=true;assert.equal(eligible(),true);
 assert.match(source,/visible=iso\.filter\(navigationCandidate\)/);
 assert.match(source,/rows\.filter\(navigationCandidate\), r = p\[/);
});
