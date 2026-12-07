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
 const begin=source.indexOf('  function searchAndZoom()'),end=source.indexOf('  /* canvases follow',begin);
 const listeners={},btn={},r=[50,50,'Sn'],search={value:'100Sn',setCustomValidity(v){this.error=v},reportValidity(){this.reported=true},blur(){this.blurred=true},focus(){},addEventListener(k,f){listeners[k]=f}};
 const ctx={chartReady:true,catalog:{resolve(q){if(q==='bad')throw Error('not found');return {atoms:[{count:1,state:{id:'sn',Z:50,N:50}}]}}},lookupDisplayState(c,q){if(q==='bad')throw Error('not found');return {id:'sn',Z:50,N:50};},search,root:{querySelector(){return {addEventListener(k,f){btn[k]=f}}}},M:new Map([[50050,r]]),key:(z,n)=>z*1000+n,T:{notfound:'not found'},view:{s:1},pin:null,selectedState:null,zoomTo(...a){ctx.zoom=a},showCard(){},plotChain(){},cv:{getBoundingClientRect(){return {width:360}},scrollIntoView(){ctx.scrolled=true}}};
 vm.runInNewContext(source.slice(begin,end),ctx);assert.equal(btn.click(),true);assert.equal(ctx.pin,r);assert.equal(ctx.zoom[3],true);assert.ok(search.blurred&&ctx.scrolled);
 search.value='bad';assert.equal(btn.click(),false);assert.equal(ctx.pin,r);assert.ok(search.reported);
 search.value='100Sn';let prevented=false;listeners.keydown({key:'Enter',preventDefault(){prevented=true}});assert.ok(prevented);assert.equal(ctx.pin,r);
});
