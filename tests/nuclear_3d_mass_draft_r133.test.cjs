const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../static/js/nuclear-studio-workspace.js');
const resolve=(z,n)=>z===50&&(n===50||n===52)?(z+n)+'Sn':null;
const x={Z:50,N:50,quantity:'me',value:'-57247.859',sigma:'32',unit:'keV',input_kind:'hypothetical',reference:''};
test('manual draft insertion is canonical and never edits input data',()=>{
 const a=W.upsertMassDraft('',x,resolve),r=W.parse(a.text).rows[0];
 assert.equal(a.label,'100Sn');assert.equal(a.rows,1);assert.equal(a.updated,false);assert.equal(r.state,'g');assert.equal(r.value,x.value);assert.equal(r.sigma,'32');assert.equal(r.input_kind,'hypothetical');
 const b=W.upsertMassDraft(a.text,{...x,sigma:'35'},resolve);
 assert.equal(b.updated,true);assert.equal(b.rows,1);assert.equal(W.parse(b.text).rows[0].sigma,'35');assert.equal(W.parse(a.text).rows[0].sigma,'32');
});
test('second nucleus remains a separate row; unknown uncertainty stays blank',()=>{
 const a=W.upsertMassDraft('',x,resolve),b=W.upsertMassDraft(a.text,{...x,N:52,value:'-70000',sigma:''},resolve);
 assert.equal(b.rows,2);assert.equal(W.massInputs(b.text,resolve)[1].e,null);assert.equal(W.parse(b.text).rows[0].value,x.value);
});
test('unknown isotope, excited state, duplicate identity and invalid reported input are refused',()=>{
 const a=W.upsertMassDraft('',x,resolve).text;
 assert.throws(()=>W.upsertMassDraft(a,{...x,N:51},resolve),/identity unavailable/);
 assert.throws(()=>W.upsertMassDraft(a.replace(',g,',',m,'),x,resolve),/non-ground-state/);
 assert.throws(()=>W.upsertMassDraft(a+a.split('\n')[1]+'\n',x,resolve),/Duplicate/);
 assert.throws(()=>W.upsertMassDraft(a,{...x,input_kind:'reported'},resolve),/requires a reference/);
 assert.throws(()=>W.upsertMassDraft(a,{...x,sigma:'-1'},resolve));
 assert.throws(()=>W.upsertMassDraft(a,{...x,value:'-57247#'},resolve));
});
test('raw extrapolation metadata is cleared on edited record only',()=>{
 const a=W.upsertMassDraft('',x,resolve).text,t=W.parse(a);
 t.header.push('value_raw','sigma_raw','value_extrapolated','note');
 Object.assign(t.rows[0],{value_raw:'-57247.859#',sigma_raw:'32#',value_extrapolated:'1',note:'keep'});
 const b=W.upsertMassDraft(W.table(t.header,t.rows),{...x,value:'-57247.800'},resolve),r=W.parse(b.text).rows[0];
 assert.equal(r.value,'-57247.800');assert.equal(r.value_raw,'');assert.equal(r.sigma_raw,'');assert.equal(r.value_extrapolated,'');assert.equal(r.note,'keep');
});
