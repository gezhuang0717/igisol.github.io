const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js');
const raw='Z,N,A,state,measurement_id,source,value,sigma,comment,all_missing\n50,50,100,g,a,Test,-1.250#,0,"exact, note",\n50,51,101,m,b,Test,2.4,?,keep,\n50,51,101,m,c,Test,3.8,0.2,duplicate coordinate,\n50,52,102,g,d,Test,,?,missing,';
test('all raw source rows and columns are independent of filters and preserve exact strings',()=>{
 const d={...C.importTable(raw,'Test'),inputRaw:raw},p=C.prepare(d.rows,{keys:['c1','c0','c6'],limits:[C.rangeLimits(true,51,51),[],[]]});
 const t=W.sourceTable(d),flags=W.cohortFlags(d.rows,t.sourceRows,p.points.map(x=>x.row));
 assert.equal(t.rows.length,4);assert.equal(t.header.length,10);assert.equal(t.rows[0][6],'-1.250#');assert.equal(t.rows[0][7],'0');assert.equal(t.rows[1][7],'?');assert.equal(t.rows[0][8],'exact, note');
 assert.deepEqual(flags,[false,true,true,false]);assert.equal(W.tablePage(t,flags,{usedOnly:true}).matched,2);assert.equal(W.tablePage(t,flags,{query:'duplicate coordinate'}).matched,1);
 assert.equal(W.tablePage(t,flags,{query:'missing',usedOnly:true}).matched,0);assert.equal(W.tablePage(t,flags,{page:99}).page,0);
 assert.equal(t.text,raw);
});
test('independent source reads use unique identities rather than a coordinate join',()=>{
 const d=C.importTable(raw,'Test'),fresh=C.importTable(raw,'Test');
 assert.deepEqual(W.cohortFlags(d.rows,fresh.rows,[d.rows[1],d.rows[3]]),[false,true,false,true]);
 const dup=[...fresh.rows,{...fresh.rows[1]}];
 assert.deepEqual(W.cohortFlags(d.rows,dup,[d.rows[1]]),[false,null,false,false,null]);
 const full={...d,columns:[...d.columns,{key:'absent',label:'unavailable [keV]',unit:'keV'}]};
 const t=W.sourceTable(full);assert.ok(t.header.includes('unavailable [keV]'));assert.ok(t.rows.every(r=>r[t.header.indexOf('unavailable [keV]')]===''));
 assert.deepEqual(W.sourceTable({rows:[],columns:[]}),{header:[],rows:[],sourceRows:[]});
 assert.equal(C.publicStudioSource('empty'),true);assert.equal(C.sanitizePopupSettings({source:'empty'}).settings.source,'empty');
});
test('paging never truncates the underlying export and duplicate measurements remain separate',()=>{
 const d={...C.importTable('X,Y\n'+Array.from({length:57},(_,i)=>i+','+(2*i)).join('\n')),inputRaw:'X,Y\n'+Array.from({length:57},(_,i)=>i+','+(2*i)).join('\n')};
 const t=W.sourceTable(d),flags=d.rows.map((r,i)=>i%2===0);
 const p=W.tablePage(t,flags,{pageSize:10,page:2,usedOnly:true});
 assert.equal(p.matched,29);assert.equal(p.indices.length,9);assert.equal(p.indices[0],40);assert.equal(t.rows.length,57);assert.equal(C.readTable(t.text).rows.length,57);
});
