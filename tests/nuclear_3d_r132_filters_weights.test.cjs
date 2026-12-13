const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js');
const d=C.importTable('Z,N,A,state,value,sigma,w,d3n,d3p,d5n,d5p\n50,50,100,g,1,.1,1,1,2,3,4\n50,51,101,m,2#,.2,3,1,,5,\n50,52,102,g,3,?,-1,1,2,,4\n51,52,103,g,4,0,,1,2,6,7');
test('pairing availability, independent quality and numerical gates preserve all source rows',()=>{
 assert.equal(C.physicalColumn(d.columns,'d5n'),'c9');assert.equal(C.physicalColumn([{key:'x',label:'Δₚ⁽⁵⁾ (pairing, 5-point)'}],'d5p'),'x');assert.equal(C.physicalColumn(d.columns,'qbm'),'');
 let q=C.scientificCohort(d.rows,{pairingKeys:['c9','c10']});assert.equal(q.rows.length,2);assert.equal(q.excluded.pairing,2);
 q=C.scientificCohort(d.rows,{quality:'known_sigma',qualityKey:'c4',gates:[C.numericGate('c4','2','4')],state:'ground'});assert.equal(q.rows.length,1);assert.equal(q.rows[0].A,103);
 assert.equal(C.scientificCohort(d.rows,{quality:'extrapolated',qualityKey:'c4'}).rows.length,1);
 assert.equal(C.scientificCohort(d.rows,{quality:'unknown_sigma',qualityKey:'c4'}).rows.length,1);
 assert.equal(C.scientificCohort(d.rows,{nuclearCategory:'nz'}).rows.length,1);
 assert.equal(C.scientificCohort(d.rows,{nuclearCategory:'magicN'}).rows.length,1);
 assert.equal(C.scientificCohort(d.rows,{nuclearCategory:'evenA'}).rows.length,2);
 assert.equal(C.scientificCohort(d.rows,{coordinates:{enabled:true,zMin:50,zMax:50,nMin:51,nMax:52}}).rows.length,2);
 assert.equal(d.rows.length,4);assert.throws(()=>C.scientificCohort(d.rows,{quality:'measured'}));
});
test('weight checkbox semantics use unit weights when disabled; invalid weights never fabricate a value',()=>{
 assert.deepEqual(C.weightSummary(d.rows,'c6'),{positive:2,missing:1,nonpositive:1,unit:0,total:4});
 assert.deepEqual(C.weightSummary(d.rows,''),{positive:0,missing:0,nonpositive:0,unit:4,total:4});
 const raw=C.importTable('X,Y,Z,w\n0,0,-2,1\n0,0,2,3\n1,1,4,-1');
 const p=C.prepare(raw.rows,{keys:['c0','c1','c2']}),o={integer:[true,true,false],mode:'unit'};
 const a=C.bins2D(p.points,p.domains,2,2,[0,1],'c3',o),b=C.bins2D(p.points,p.domains,2,2,[0,1],'',o);
 assert.equal(a.find(x=>x.count===2).weightedMean,1);assert.equal(b.find(x=>x.count===2).weightedMean,0);assert.equal(a.find(x=>x.count===1).weightedMean,null);assert.equal(b.find(x=>x.count===1).weightedMean,4);
 assert.equal(C.migrateAxisRangeSettings({weight:'c3'}).weightEnabled,true);assert.equal(C.migrateAxisRangeSettings({weight:'c3',weightEnabled:'false'}).weightEnabled,'false');
 assert.equal(C.sanitizePopupSettings({source:'ame',weightEnabled:false,recordFiltersEnabled:true,pairingGate:'p5n'}).settings.pairingGate,'p5n');
});


test('pairing identity accepts exact source aliases but never uncertainty/residual columns',()=>{
 const match=(id,label,unit='')=>C.physicalColumn([{key:'x',label,unit}],id);
 for(const [id,tag,order] of [['d3n','Δₙ⁽³⁾',3],['d3p','Δₚ⁽³⁾',3],['d5n','Δₙ⁽⁵⁾',5],['d5p','Δₚ⁽⁵⁾',5]]){
  for(const label of [id,id.toUpperCase(),id+' [keV]',tag,tag+' (pairing)',tag+' (pairing, '+order+'-point)',tag+' [MeV]'])assert.equal(match(id,label),'x',label);
  for(const label of [tag+' uncertainty',tag+' residual',tag+' model difference',id+'_sigma',id+'_uncertainty','σ('+tag+')',tag+' [s]'])assert.equal(match(id,label),'',label);
  assert.equal(C.physicalColumn([{key:'a',label:id},{key:'b',label:tag}],id),'');
  assert.equal(C.physicalColumn([{key:'x',label:'value [keV]'}],id,tag+' (pairing)'),'x');
  assert.equal(C.physicalColumn([{key:'x',label:'value [keV]'}],id,tag+' residual'),'');
 }
 const source='Z,N,value,d5n [keV],Δₙ⁽⁵⁾ uncertainty\n50,50,1,0,9\n50,51,2,,9\n50,52,3,-2#,9\n50,53,4,?,9';
 const t=C.importTable(source),before=JSON.stringify(t.rows);
 const key=C.physicalColumn(t.columns,'d5n');assert.equal(key,'c3');
 assert.deepEqual(C.scientificCohort(t.rows,{pairingKeys:[key]}).rows.map(r=>r.N),[50,52]);
 assert.equal(JSON.stringify(t.rows),before);
});
