const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
test('legacy chain sessions retain physical selections and manual colours',()=>{
 const o={mode:'chain1d',source:'local',chainFamily:'nz',chainObservable:'c3',chainCoordinate:'auto',colour:'c4',chainScale:'log',chainYMin:'1',classMethod:'manual',classEdges:'10,20',classBoundary:'lower',palette:'plasma',legend:'false'};
 const q=C.migrateStudioChainSettings(o);
 assert.equal(q.workspaceMode,'chain1d');assert.equal(q.mode,'scatter');assert.equal(q.chainType,'nz');assert.equal(q.chainCoordinate,'A');assert.equal(q.chainQuantity,'c3');assert.equal(q.chainColour,'c4');assert.equal(q.chainScale,'log');assert.equal(q.chainYMin,'1');assert.equal(q.chainColourMethod,'manual');assert.equal(q.chainColourEdges,'10,20');assert.equal(q.chainColourBoundary,'lower');assert.equal(q.chainColourPalette,'plasma');assert.equal(q.chainColourBar,'false');assert.equal(o.mode,'chain1d');
 assert.deepEqual(C.migrateStudioChainSettings({workspaceMode:'studio3d',mode:'hist3d'}),{workspaceMode:'studio3d',mode:'hist3d'});
});
test('numeric palette independent of source-state line palette',()=>{
 const d=C.importTable('Z,N,state,source,value,colour\n50,50,g,A,1,1\n50,51,g,A,2,2');
 const p=C.prepareChain(d.rows,{type:'isotope',fixed:50,quantity:'c4',colourKey:'c5'}),o={palette:'accessible',numericPalette:'plasma',colourConfig:{method:'manual',edges:[1.5]}},a=R.buildChain(p,o),b=R.buildChain(p,{...o,numericPalette:'viridis'});
 assert.deepEqual(a.series,b.series);assert.deepEqual(a.domains,b.domains);assert.equal(a.colourBar.palette,'plasma');assert.equal(b.colourBar.palette,'viridis');assert.equal(a.shapes.filter(x=>x.kind==='chainSegment')[0].stroke,b.shapes.filter(x=>x.kind==='chainSegment')[0].stroke);assert.equal(a.shapes.filter(x=>x.kind==='chainPoint')[0].fill,C.color(0,[0,1],'plasma'));
});
