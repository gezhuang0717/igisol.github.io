const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js');
const original='Z,N,A,nuclide,state,value,sigma,unit\n50,50,100,100Sn,g,100,2,keV\n50,52,102,102Sn,g,120,3,keV\n';
const replacement='Z,N,A,nuclide,state,source,measurement_id,Observable [keV],Other [eV]\n3,3,6,6Li,g,Eval,a,-1,5\n3,4,7,7Li,g,Eval,b,2,6\n';
const map={me:'c5',N:'c1',Z:'c0'};
test('replacement input cannot inherit old example column map or filters',()=>{
 const a=W.draftContext(original,replacement,'',map,'example:old.csv','example:old.csv');
 assert.equal(a.compatible,false);assert.equal(a.map,null);assert.equal(a.preserve,false);
 const b=W.draftContext(original,original,'',map,'example:old.csv','example:new.csv');
 assert.equal(b.compatible,true);assert.equal(b.map,null);assert.equal(b.preserve,false);
 assert.equal(C.prepare(C.importTable(replacement).rows,{keys:['c1','c0','c7'],limits:[[8,null],[8,null],[]]}).points.length,0);
 assert.equal(C.prepare(C.importTable(replacement).rows,{keys:['c1','c0','c7']}).points.length,2);
});
test('same-schema editing and appended provenance retain the correct positional mapping',()=>{
 const t=W.parse(original);t.header.push('source_kind');t.rows[0].value='101';t.rows[0].source_kind='Local edit';
 const edited=W.table(t.header,t.rows);
 const a=W.draftContext(original,edited,'',map,'example:old.csv','example:old.csv');
 assert.equal(a.compatible,true);assert.equal(a.map,map);assert.equal(a.preserve,true);
 assert.equal(W.draftContext(original,edited,original,null,null,'local').preserve,true);
 assert.equal(W.draftContext(original,original.replace('keV','MeV'),original,map,'local','local').preserve,false);
 assert.equal(W.compatibleInputColumns(original,original.replace('value,sigma','sigma,value')),false);
 assert.equal(W.compatibleInputColumns('',original),false);
});
test('no inherited original-source claims for replacement table',()=>{
 const a=W.draftContext(original,replacement,original,map,'local','local');
 const raw=W.markEdits(a.compatible?original:'',replacement);
 assert.equal(raw,replacement);assert.equal(W.parse(raw).header.includes('baseline_value'),false);
});
