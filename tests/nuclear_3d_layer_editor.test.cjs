const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('Z,N,A,nuclide,value,sigma\n28,50,78,78Ni,2600,33\n28,48,76,76Ni,1000,20\n29,51,80,80Cu,0,0\n30,52,82,82Zn,-600,10\n32,55,87,87Ge,1100,?');
const p=C.prepare(d.rows,{keys:['c1','c0','c4']});
const opts={mode:'hist3d',plane:'3d',histMetric:'value',labels:['N','Z','Energy'],units:['','','keV'],integerAxes:[true,true,false],binMode:'unit',equalNuclear:true,highlightNuclide:'78Ni',palette:'plasma',legend:true};
const main={prep:p,opt:opts},projections=['nz','na','za'].map((pair,i)=>({id:['xy','xz','yz'][i],prep:C.nuclearPlane(p,pair),opt:{...opts,mode:'heat-value',plane:'xy',labels:[...C.nuclearPairs[pair],'Energy']}}));
for(const [w,h] of [[320,560],[850,620],[1440,760]])test('stable free anchors, independent dimensions, stack and source invariance '+w,()=>{
 const raw=JSON.stringify(p),a=R.compose(main,projections,w,h,{layout:'free'}),b=R.compose(main,projections.filter(q=>q.id!=='xz'),w,h,{layout:'free'});
 for(const id of ['xy','yz']){const f=s=>s.layout.composite.frames.find(q=>q.id===id);assert.deepEqual(f(a),f(b));}
 const c=R.compose(main,projections,w,h,{layout:'free',positions:{xy:{widthFactor:1.6,heightFactor:.9,scale:1,dx:10,order:10},yz:{order:2}}});
 assert.equal(c.composition.layers.at(-1).id,'xy');assert.deepEqual(c.bins,a.bins);assert.equal(JSON.stringify(p),raw);
 const x=c.composition.layers.at(-1);assert.equal(R.layerAt(c,x.x+x.w/2,x.y+x.h/2).id,'xy');assert.equal(R.layerAt(c,-1,-1),null);
 assert.ok(c.layout.composite.frames.every(f=>f.x>=-1e-8&&f.y>=-1e-8&&f.x+f.w<=c.width+1e-8&&f.y+f.h<=c.height+1e-8));
});
test('share only identical scientific mappings, retain independent mappings and bins',()=>{
 const a=R.compose(main,projections,960,760,{layout:'arranged'}),b=R.compose(main,projections,960,760,{layout:'arranged',sharedLegend:true});
 assert.deepEqual(b.layout.composite.legendOwners,{main:'main',xy:'main',xz:'main',yz:'main'});
 assert.equal(b.composition.layers.filter(l=>l.scene.shapes.some(s=>s.kind==='colourSwatch')).length,1);assert.deepEqual(a.bins,b.bins);
 for(const l of b.composition.layers)assert.deepEqual(l.scene.colourDomain,a.composition.layers.find(q=>q.id===l.id).scene.colourDomain);
 const different=projections.map(l=>l.id==='xy'?{...l,opt:{...l.opt,palette:'viridis'}}:l.id==='xz'?{...l,opt:{...l.opt,mode:'heat-count'}}:l);
 const c=R.compose(main,different,960,760,{sharedLegend:true});assert.equal(c.layout.composite.legendOwners.xy,'xy');assert.equal(c.layout.composite.legendOwners.xz,'xz');
 const hide=R.compose(main,projections,960,760,{sharedLegend:true,mainVisible:false});assert.deepEqual(hide.layout.composite.legendOwners,{xy:'xy',xz:'xy',yz:'xy'});
 assert.doesNotMatch(R.svg(b),/\b(?:NaN|Infinity|undefined)\b/);
});
for(const mode of ['hist3d','scatter'])test('wall foreground glyphs and geometry visibility '+mode,()=>{
 const a=R.build(p,{...opts,mode},960,760),o={...opts,mode,wallPlanes:['xy','xz','yz'],wallOffsets:{xy:.05,xz:.12,yz:.19},wallMarkerSize:{xy:3,xz:2,yz:1},wallMarkerShape:{xy:'square',xz:'diamond',yz:'circle'},wallLineWidth:{xy:1.3},wallForeground:{xy:true},wallLabels:true,wallLabelVisible:{xz:false}},b=R.build(p,o,960,760),c=R.build(p,{...o,mainGeometry:false},960,760);
 assert.deepEqual(b.bins,a.bins);assert.deepEqual(c.bins,a.bins);assert.equal(c.rendered,a.rendered);assert.equal(c.picks.length,0);assert.equal(c.projectedPoints,b.projectedPoints);
 assert.ok(b.shapes.some(s=>s.kind==='wallPoint'&&s.wall==='xy'&&s.type==='rect'));assert.ok(b.shapes.some(s=>s.kind==='wallPoint'&&s.wall==='xz'&&s.type==='poly'));
 assert.equal(b.wallPositions.xy.markerRadius,Math.max(1,3.8*.48)*3);assert.equal(b.wallPositions.xy.lineWidth,1.3);assert.equal(b.wallPositions.xy.foreground,true);
 assert.ok(!b.shapes.some(s=>s.kind==='wallLabel'&&s.wall==='xz'));
 const front=b.shapes.findIndex(s=>s.kind==='wallPoint'&&s.wall==='xy'),back=b.shapes.findIndex(s=>s.kind==='wallPoint'&&s.wall==='xz');assert.ok(front>back);
 assert.doesNotMatch(R.svg(c),/\b(?:NaN|Infinity|undefined)\b/);
});
test('public popup allows only explicit new presentation settings',()=>{
 const a=C.sanitizePopupSettings({source:'ame',edition:'2026',sharedLegend:true,'layer-width-xy':1.4,'wall-front-xz':true,dragLayers:true,local_table:'private',token:'secret'}).settings;
 assert.equal(a.sharedLegend,'true');assert.equal(a['layer-width-xy'],'1.4');assert.equal(a['wall-front-xz'],'true');assert.equal(a.dragLayers,'true');assert.equal(a.local_table,undefined);assert.equal(a.token,undefined);
});
