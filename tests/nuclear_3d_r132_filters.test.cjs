const test=require('node:test'),assert=require('node:assert/strict'),C=require('../static/js/nuclear-3d-core.js');
test('pairing availability gates select real finite stencil fields, never manufacture values',()=>{
 const d=C.importTable('Z,N,A,state,value,sigma,d3n,d5n,d3p,d5p,weight\n28,50,78,g,10,1,1,2,,3,1\n28,51,79,g,20#,2,1,,2,,3\n29,50,79,m,30,,1,4,3,,0\n29,51,80,g,40,0,,,,5,\n');
 const keys=d.columns;assert.equal(C.stencilKey(keys,'d5n'),'c7');assert.equal(C.stencilKey(keys,'d5p'),'c9');
 const g=C.scientificCohort(d.rows,{stencil:'d5n',stencilKey:'c7',state:'ground'});assert.equal(g.rows.length,1);assert.equal(g.rows[0].N,50);assert.equal(g.excluded.stateGate,1);assert.equal(g.excluded.stencilUnavailable,2);assert.throws(()=>C.scientificCohort(d.rows,{stencil:'d5n'}));
 const q=C.scientificCohort(d.rows,{quality:'knownSigma',qualityKey:'c4',gates:[C.numericGate('c4','15','40')]});assert.deepEqual(q.rows.map(r=>r.values.c4.v),[20,40]);assert.equal(d.rows.length,4);
 assert.equal(C.scientificCohort(d.rows,{family:'magicN'}).rows.length,2);
});
test('weight toggle changes weighted statistics, retains rows and migrates legacy settings',()=>{
 const d=C.importTable('X,Y,Z,w\n1,1,10,1\n1,1,30,3\n2,2,100,0\n2,2,200,');const p=C.prepare(d.rows,{keys:['c0','c1','c2']});
 const bin=flag=>C.bins2D(p.points,p.domains,2,2,[0,1],C.effectiveWeight(flag,'c3'),{mode:'unit',integer:[true,true,false]});
 assert.equal(bin(true).find(b=>b.count===2&&b.weightCount===2).weightedMean,25);assert.equal(bin(false)[0].weightedMean,20);assert.equal(bin(true).find(b=>b.weightCount===0).weightedMean,null);assert.equal(bin(false).reduce((a,b)=>a+b.count,0),4);
 assert.equal(C.migrateWeightSettings({weight:'c3'}).weightEnabled,true);assert.equal(C.migrateWeightSettings({weight:'c3',weightEnabled:false}).weightEnabled,false);
});
