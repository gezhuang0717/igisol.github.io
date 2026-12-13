const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js');
test('portable formatting never changes data, axes, filters or physical metadata',()=>{
 const original={source:'local',x:'c1',y:'c0',z:'c4',colour:'c6',xmin:50,xmax:52,parity:'ee',measured:true,classEdges:'10,20',histMetric:'mean',chainFixedZ:50,font:12,legend:true,mode:'scatter'};
 const p=C.validateFigureFormat('studio3d',original,{strict:false});assert.deepEqual({...p.settings},{font:12,legend:true,mode:'scatter'});
 const a={...original,...C.figureRecipe('columns','studio3d').settings};for(const k of ['source','x','y','z','colour','xmin','xmax','parity','measured','classEdges','histMetric','chainFixedZ'])assert.equal(a[k],original[k]);
 const raw=C.figureFormatText('studio3d',{palette:'accessible',font:14,legend:false,ratio:1.35,'layer-dx-xy':-40});
 const round=C.readFigureFormat(raw);assert.equal(round.workspace,'studio3d');assert.equal(round.settings.legend,false);assert.equal(round.settings['layer-dx-xy'],-40);assert.equal(round.settings.ratio,1.35);assert.equal(C.figureFormatText(round.workspace,round.settings),raw);
 for(const bad of [{source:'local'},{x:'c5'},{classEdges:'10,20'},{histMetric:'sum'},{customAnnotation:'private'},{font:99},{legend:'maybe'},{palette:'constructor'},{mode:'unknown'}])assert.throws(()=>C.validateFigureFormat('studio3d',bad));
 assert.throws(()=>C.readFigureFormat('key\tvalue\nschema\tnuclear-studio-format-v1\nworkspace\tstudio3d\nsource\tlocal\n'));
 assert.throws(()=>C.figureRecipe('surface','chain1d'));
 const chain=C.figureRecipe('paper','chain1d');assert.equal(chain.settings.chainFont,14);assert.equal(chain.settings.chainTitleVisible,false);assert.equal(chain.settings.chainQuantity,undefined);
 assert.throws(()=>C.validateFigureFormat('chain1d',{chainFixedZ:50}));assert.throws(()=>C.validateFigureFormat('chain1d',{mode:'scatter'}));
});
test('chain raw values and uncertainty export preserve numeric tokens and protect free text',()=>{
 const d=C.importTable('Z,N,A,nuclide,state,source,measurement_id,value,sigma,reference\n50,50,100,100Sn,g,AME,1,-1.250#,0,=malicious\n50,51,101,101Sn,g,AME,2,2.0,?,Safe');
 const p=C.prepareChain(d.rows,{type:'isotope',fixed:50,quantity:'c7'}),t=C.chainExportRows(p,'Mass excess','keV'),raw=C.chainDelimited(t),out=C.readTable(raw),rows=out.rows.map(r=>Object.fromEntries(out.header.map((k,i)=>[k,r[i]])));
 assert.equal(rows[0].value_raw,'-1.250#');assert.equal(rows[0].value,'-1.25');assert.equal(rows[0].sigma,'0');assert.equal(rows[0].reference,"'=malicious");assert.equal(rows[1].sigma,'');assert.equal(C.readTable(C.chainDelimited(t,'\t')).rows[0][t.headers.indexOf('value_raw')],'-1.250#');
 const x=C.xlsx([t.headers,...t.rows]);assert.equal(x[0],80);assert.equal(x[1],75);
});
