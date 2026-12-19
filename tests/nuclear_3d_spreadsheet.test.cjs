'use strict';
// Local checks for both spreadsheet entry points. Run from the website root
// with node --test tests/nuclear_3d_spreadsheet.test.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const W = require('../static/js/nuclear-studio-workspace.js');
const C = require('../static/js/nuclear-3d-core.js');
const P = require('../static/js/physics.js');

const readData = name => fs.readFileSync(path.join(__dirname, '../static/data', name), 'utf8');
const resolve = (z, n) => z === 50 && n >= 78 && n <= 85 ? (z+n)+'Sn' : null;
const xyz = 'N,Z,value,value_sigma,note\n80,50,2.1,0.2,"A, B"\n81,50,2.5,0.1,C\n82,50,3.0,0.3,D\n';
const masses = '50\t81\t-77000\t1.2\n50\t82\t-76500\t\n50\t83\t-71000\t0.8\n';
const source = readData('examples/nudat3/AME2026_derived_d3p.csv');
const original = W.parse(source);
const rowOf = key => original.rows.findIndex(r => r.nuclide === key)+1;
function close(a,b,tolerance=1e-8) {
  assert.ok(Number.isFinite(a) && Math.abs(a-b) < tolerance, a+' vs '+b);
}

test('Excel rectangle preserves untouched entries, decimal tokens, zero and unknown', () => {
  const block = '\uFEFF−4.00\t0\r\n1.23e-3\t\r\n';
  const p = W.pasteCells(xyz, block, 2, 'value');
  assert.equal(p.rows,2);
  assert.equal(p.columns,2);
  assert.deepEqual(p.changes.map(c => [c.row,c.key,c.before,c.value]), [
    [2,'value','2.5','-4.00'],[2,'value_sigma','0.1','0'],
    [3,'value','3.0','1.23e-3'],[3,'value_sigma','0.3','']
  ]);
  assert.deepEqual(W.parse(p.text).rows[0], W.parse(xyz).rows[0]);
  const d = C.importTable(p.text), key = d.columns.find(c => c.label === 'value').key;
  assert.deepEqual(d.rows.map(r => C.field(r,key).s), [0.2,0,null]);
  assert.deepEqual(d.rows.map(r => C.field(r,key).v), [2.1,-4,0.00123]);
  assert.equal(C.field(d.rows[1],key).rawV,'-4.00');
});

test('reject invalid or misplaced rectangles as a unit, including a bad last cell', () => {
  for (const [block,row,key] of [
    ['5\t0\n6\t-0.1',1,'value'], ['5\t0\n6',1,'value'], ['5\n\n6',1,'value'],
    ['5\t',1,'value_sigma'], ['5\n6',3,'value'], ['5',0,'value'], ['5',1.5,'value'],
    ['5',1,'missing'], ['5',1,'N'], ['5',1,'Z'], ['5',1,'note'], ['2.1',1,'value'],
    ['5\t0\t6',1,'value'], ['\t0.1',1,'value'], ['6\n\n',1,'value']
  ]) assert.throws(() => W.pasteCells(xyz,block,row,key), JSON.stringify([block,row,key]));
  for (const token of ['#','=A1','+SUM(A1:A5)','nan','Infinity','1e309','7e-500','1,25','1#','0xFF']) {
    assert.throws(() => W.pasteCells(xyz,token,1,'value'), token);
    assert.throws(() => W.appendMassCells('','50\t82\t123\t'+token,resolve), token);
  }
  assert.equal(W.parse(xyz).rows[1].value,'2.5');
});

test('numeric spreadsheet does not silently shift past protected fields or edit a computed comparison', () => {
  const t = C.readTable(source);
  assert.ok(W.editableColumns(t).every(k => ['value','sigma'].includes(k)));
  for (const k of ['A','state','measurement_id','unit','source_line','reference','value_raw','sigma_raw'])
    assert.throws(() => W.pasteCells(source,'3',1,k));
  for (const k of ['delta','ame_value','original_value','stencil_shift']) {
    const raw = 'X,Y,value,'+k+'\n1,2,3,4\n';
    assert.deepEqual(W.editableColumns(C.readTable(raw)), []);
    assert.throws(() => W.pasteCells(raw,'8',1,'value'));
  }
  const both = 'X,Y,value,sigma,uncertainty\n1,2,3,4,5\n';
  assert.throws(() => W.pasteCells(both,'6',1,'value'));
});

test('a pasted observable is hypothetical and cannot inherit the evaluated covariance label', () => {
  const i = rowOf('132Sn');
  assert.ok(i > 0);
  const old = original.rows[i-1];
  assert.equal(old.uncertainty_model,'AME2026 AMDC covariance');
  const p = W.pasteCells(source, '3074.9100\t0.000', i, 'value');
  const draft = W.parse(p.text), edited = draft.rows[i-1];
  assert.equal(edited.value_raw,'3074.9100');
  assert.equal(edited.sigma_raw,'0.000');
  assert.equal(edited.baseline_value_raw,'3073.91');
  assert.equal(edited.baseline_sigma_raw,'2.324463');
  assert.equal(edited.baseline_reference,old.reference);
  assert.equal(edited.baseline_uncertainty_model,old.uncertainty_model);
  assert.match(edited.source_kind,/hypothetical/i);
  assert.doesNotMatch(edited.uncertainty_model,/AMDC/);
  assert.match(edited.uncertainty_model,/covariance not supplied/);
  for(const key of ['Z','N','A','nuclide','state','unit','source_line','quantity'])
    assert.equal(edited[key],old[key],key);
  for(const key of original.header)assert.equal(draft.rows[0][key],original.rows[0][key],key);
  const second = W.pasteCells(p.text,'3075.91\t',i,'value');
  const fresh = W.parse(W.markEdits(p.text,second.text)).rows[i-1];
  assert.equal(fresh.baseline_value_raw,'3073.91');
  assert.equal(fresh.previous_value_raw,'3074.9100');
  assert.equal(fresh.baseline_uncertainty_model,'AME2026 AMDC covariance');
  assert.equal(fresh.sigma,'');
  const compared = W.parse(W.compareOriginal(second.text)).rows[i-1];
  close(Number(compared.delta),2);
  assert.equal(compared.delta_sigma,'');
  assert.deepEqual(W.parse(source),original);
});

test('flagged source requires explicit value and uncertainty, preserving both original flags', () => {
  const i = original.rows.findIndex(r => r.value_raw.endsWith('#') && r.sigma_raw.endsWith('#'))+1;
  assert.ok(i > 0);
  assert.throws(() => W.pasteCells(source,'1',i,'value'));
  assert.throws(() => W.pasteCells(source,'1',i,'sigma'));
  const p = W.pasteCells(source,'1.00\t0.2',i,'value');
  const r = W.parse(p.text).rows[i-1];
  assert.equal(r.baseline_value_raw,original.rows[i-1].value_raw);
  assert.equal(r.baseline_sigma_raw,original.rows[i-1].sigma_raw);
  assert.equal(r.value_raw,'1.00');
  assert.equal(r.sigma_raw,'0.2');
  const a = W.parse(W.compareOriginal(p.text)).rows[i-1];
  assert.ok(a.delta.endsWith('#'));
  assert.equal(a.delta_sigma,'');
});

test('mass paste accepts a missing fourth column or a blank uncertainty without inferring precision', () => {
  const three = W.appendMassCells('','50\t80\t-80129.60',resolve);
  assert.equal(W.massInputs(three.text,resolve)[0].e,null);
  const p = W.appendMassCells(three.text,masses.replace('1.2','0'),resolve);
  assert.equal(p.rows,3);
  assert.deepEqual(p.changes.map(c=>c.label),['131Sn','132Sn','133Sn']);
  const t = W.parse(p.text);
  assert.equal(t.rows[0].value,'-80129.60');
  assert.ok(t.rows.every(r=>r.input_kind==='hypothetical' && r.quantity==='me' && r.state==='g' && r.unit==='keV'));
  assert.deepEqual(W.massInputs(p.text,resolve).map(r=>r.e),[null,0,null,0.8]);
});

test('mass paste refuses duplicate rows, invalid ground states, locked constants and nonphysical errors', () => {
  const existing = W.appendMassCells('','50\t82\t−76545\t1',resolve).text;
  assert.throws(() => W.appendMassCells(existing,masses,resolve));
  assert.equal(W.parse(existing).rows[0].value,'-76545');
  for(const block of ['50\t82\t3\n50\t82\t4','50\t82.5\t3','50\t89\t3',
    '50\t82\t\t3','50\t82\t1\t-1','50\t82\t1\t3\t4','50\t82','50\t82\t3\n50\t81\t3\t0'])
    assert.throws(() => W.appendMassCells('',block,resolve),block);
  for(const [z,n] of [[0,1],[1,0],[2,2],[0,0],[-1,3]])
    assert.throws(() => W.appendMassCells('',z+'\t'+n+'\t5',()=> 'ineligible'));
  assert.throws(() => W.appendMassCells(existing.replace(',g,',',m,'),'50\t81\t42',resolve));
});

test('preserve imported uncertainty alias, unit, reference and status on append and manual edit', () => {
  const raw='Z,N,state,quantity,value,uncertainty,unit,input_kind,reference\n50,80,g,me,-80.1296,0.0009,MeV,reported,"a, b"\n';
  const x={Z:50,N:81,quantity:'me',value:'-77000',sigma:'1.2',unit:'keV',input_kind:'hypothetical',reference:''};
  for(const text of [W.appendMassCells(raw,'50\t81\t-77000\t1.2',resolve).text,
                      W.upsertMassDraft(raw,x,resolve).text]) {
    const [a,b]=W.massInputs(text,resolve);
    close(a.me,-80129.6);
    close(a.e,0.9);
    assert.equal(a.reference,'a, b');
    assert.match(a.kind,/reported/);
    assert.equal(b.e,1.2);
  }
  const conflict='Z,N,state,quantity,value,sigma,uncertainty,unit\n50,80,g,me,1,1.0,0.9,keV';
  assert.throws(()=>W.appendMassCells(conflict,masses,resolve));
});

test('three synthetic Sn masses propagate to five adjacent S2n stencils with shared neutron terms', () => {
  // Numerical oracle uses the tabulated AME2026 mass excesses directly.
  // This isolates diagonal propagation, with no imported AMDC matrix.
  const table = JSON.parse(readData('ame2026.json'));
  assert.equal(table.metadata.name,'AME2026');
  const data = new Map(table.rows.filter(([z,a])=>z===50 && a>=128 && a<=135 || a<=1 || z===2&&a===4)
    .map(([z,a,el,me,sigma])=>[z+','+(a-z),P.primitive('test:'+z+':'+a,me,sigma)]));
  const getMass=(z,n)=>data.get(z+','+n)||null;
  const constants={MEn:getMass(0,1), MEH:getMass(1,0), MEa:getMass(2,2)};
  const centres=Array.from({length:6},(_,i)=>[50,80+i,(130+i)+'Sn']);
  const inputs=W.massInputs(W.appendMassCells('',masses,resolve).text,resolve);
  const result=W.massSurface({centres,getMass,constants,reference:(z,n,q,b)=>b,inputs,quantity:'s2n',edition:'AME2026'});
  assert.equal(result.affected,5);
  assert.equal(result.rows.length,6);
  const updates = new Map([[81,{v:-77000,e:1.2}],[82,{v:-76500,e:null}],[83,{v:-71000,e:0.8}]]);
  const mass = n => updates.get(n) || getMass(50,n);
  const shifts=[0,-278.343,-46.541,404.452,46.541,-126.109];
  for(const [i,row] of result.rows.entries()) {
    const n=80+i, a=mass(n-2), b=mass(n), neutron=constants.MEn;
    assert.equal(row.N,n);
    assert.equal(row.affected,Number(i!==0));
    assert.equal(row.input_mass_changed,Number(updates.has(n)));
    close(row.value,a.v+2*neutron.v-b.v);
    close(row.stencil_shift,shifts[i]);
    if(a.e===null || b.e===null)assert.equal(row.sigma,'');
    else close(row.sigma,Math.hypot(a.e,2*neutron.e,b.e),1e-12);
    assert.equal(row.delta_sigma,'');
  }
  assert.equal(getMass(50,82).v,-76546.541);
});

test('ambiguous records cannot take another observation as their baseline', () => {
  const ambiguous = 'Z,N,A,nuclide,state,value,sigma,unit\n50,82,132,132Sn,g,4,0.2,keV\n50,82,132,132Sn,g,5,0.3,keV';
  assert.throws(() => W.pasteCells(ambiguous,'6\t1',1,'value'));
  const unique = 'Z,N,A,nuclide,state,value,sigma,unit,measurement_id\n50,82,132,132Sn,g,4,0.2,keV,a\n50,82,132,132Sn,g,5,0.3,keV,b';
  const p = W.pasteCells(unique,'6\t1',1,'value');
  assert.deepEqual(W.parse(p.text).rows.map(r=>[r.measurement_id,r.baseline_value,r.value]),[['a','4','6'],['b','5','5']]);
});

test('generic tables carrying publication metadata cannot silently relabel new values as measurements', () => {
  for(const key of ['source_kind','reference','doi','source','reference_edition','input_kind','uncertainty_model','evidence']){
    const raw='N,Z,value,sigma,unit,'+key+'\n82,50,123,0.5,keV,AME2026';
    assert.throws(() => W.pasteCells(raw,'500\t0',1,'value'),key);
  }
});

test('equal duplicate uncertainty fields stay in agreement after appending masses', () => {
  const raw='Z,N,state,quantity,value,sigma,uncertainty,unit\n50,80,g,me,1,0.9,0.9,keV';
  const next=W.appendMassCells(raw,masses,resolve).text;
  assert.deepEqual(W.massInputs(next,resolve).map(r=>r.e),[0.9,1.2,null,0.8]);
  for(const r of W.parse(next).rows)assert.equal(r.sigma,r.uncertainty);
});

test('pasting into a reported mass row cannot produce an apparent new reported measurement', () => {
  const raw='Z,N,A,nuclide,state,quantity,value,sigma,unit,input_kind,reference\n50,82,132,132Sn,g,me,-76500,0.2,keV,reported,article';
  assert.match(W.massInputs(raw,resolve)[0].kind,/reported/);
  const next=W.pasteCells(raw,'-76510\t1',1,'value').text;
  const r=W.parse(next).rows[0];
  assert.equal(r.input_kind,'hypothetical');
  assert.match(r.source_kind,/hypothetical/);
  assert.match(W.massInputs(next,resolve)[0].kind,/hypothetical/);
  assert.equal(r.baseline_reference,'article');
  assert.equal(r.baseline_value,'-76500');
});
