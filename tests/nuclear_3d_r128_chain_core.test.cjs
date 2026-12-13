const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js');
const raw='Z,N,A,nuclide,state,source,measurement_id,value,sigma,reference\n50,50,100,100Sn,g,AME,1,1,.1,R1\n50,51,101,101Sn,g,AME,2,2,.2,R2\n50,52,102,102Sn,g,AME,3,3#,0,R3\n50,52,102,102Sn,g,AME,4,4,.4,R4\n50,53,103,103Sn,g,AME,5,5,?,R5\n50,54,104,104Sn,g,AME,6,6,.6,R6\n50,51,101,101mSn,m,AME,7,9,.9,R7\n50,51,101,101Sn,g,EXPT,8,2.1,.1,R8\n51,50,101,101Sb,g,AME,9,0,0,R9\n49,51,100,100In,g,AME,10,-1,.1,R10\n49,49,98,98In,g,AME,11,7,.1,R11\n51,51,102,102Sb,g,AME,12,8,.2,R12\n50,55,105,105Sn,g,AME,13,,,R13\n50,56,107,106Sn,g,AME,14,10,.1,R14\n50,57,107,107Sn,,AME,15,12,.2,R15\n50,58,108,108Sn,,AME,16,13,.2,R16';
const d=C.importTable(raw),o={type:'isotope',fixed:50,quantity:'c7'},get=q=>C.prepareChain(d.rows,{...o,...q});
test('all four 1D chains use physical coordinates and no hidden axis',()=>{
 const a=get({});assert.equal(a.points.length,10);assert.equal(a.coordinate,'N');assert.equal(a.excluded.coordinate,1);assert.equal(a.excluded.missing,1);assert.equal(a.series.length,4);assert.equal(a.ambiguous,1);
 assert.deepEqual(get({type:'isotone',fixed:50}).points.map(x=>x.x),[50,51]);
 assert.deepEqual(get({type:'isobar',fixed:100}).points.map(x=>x.x),[50,49]);
 const nz=get({type:'nz',coordinate:'A'});assert.deepEqual(nz.points.map(x=>x.x),[100,98,102]);assert.equal(nz.series[0].segments.length,2);
 assert.equal(get({coordinate:'A'}).points[0].x,100);assert.equal(a.points[0].datum.v,1);
});
test('duplicates, independent source/state, unknown state and gaps never fabricate lines',()=>{
 const a=get({}),s=a.series.find(x=>x.source==='AME'&&x.state==='g');
 assert.deepEqual(s.segments.map(e=>e.map(p=>p.x)),[[50,51],[53,54]]);
 assert.equal(s.points.filter(p=>p.x===52).length,2);
 const unknown=a.series.find(x=>x.state==='');assert.equal(unknown.points.length,2);assert.equal(unknown.segments.length,0);
 assert.equal(get({state:'ground'}).points.length,7);assert.equal(get({state:'excited'}).points.length,1);
 const sparse=get({xMin:50,xMax:54,yMin:2,yMax:6});assert.equal(sparse.points.length,6);
 assert.equal(get({type:'isobar',fixed:101,scale:'log'}).excluded.log,1);
 assert.equal(get({measured:true}).excluded.flag,1);
});
test('export retains source state, exact uncertainty, raw flag and missing versus zero',()=>{
 const a=get({}),t=C.chainExportRows(a,'Mass excess','keV'),r=t.rows.map(row=>Object.fromEntries(t.headers.map((h,i)=>[h,row[i]])));
 assert.equal(r.length,a.points.length);assert.equal(r.find(x=>x.id==='3').value_raw,'3#');assert.equal(r.find(x=>x.id==='3').sigma,0);
 assert.equal(r.find(x=>x.id==='5').sigma,null);assert.equal(r.find(x=>x.id==='8').source,'EXPT');assert.equal(r.find(x=>x.id==='7').state,'m');assert.equal(r.find(x=>x.id==='7').reference,'R7');
 assert.equal(r.find(x=>x.id==='3').value_extrapolated,true);assert.equal(r.find(x=>x.id==='3').quantity,'Mass excess');
 assert.equal(C.readTable(C.delimited(t.headers,t.rows,'\t')).rows.length,10);
});
test('reject invalid coordinates, filters and settings without changing input',()=>{
 const before=JSON.stringify(d.rows);
 for(const q of [{fixed:1.2},{fixed:-1},{type:'isobar',fixed:0},{coordinate:'Z'},{type:'bad'},{scale:'bad'},{xMin:55,xMax:50},{yMin:'bad'},{state:'isomer'}])assert.throws(()=>get(q));
 assert.equal(get({fixed:999}).points.length,0);assert.equal(JSON.stringify(d.rows),before);
});
