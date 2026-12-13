const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const C=require('../static/js/nuclear-3d-core.js'),root=path.join(__dirname,'..'),folder=path.join(root,'static/data/examples/nudat3');
const G=require('../tools/build_studio_complete_inputs.cjs');
test('complete source input generation is deterministic and pinned',()=>cp.execFileSync(process.execPath,[path.join(root,'tools/build_studio_complete_inputs.cjs'),'--check'],{stdio:'inherit'}));
for(const [name,count] of [['AME2026_full_evaluated_columns',3723],['AME2026_rounded_mass_columns',3723],['NUBASE2026_all_state_columns',6151],['NUBASE2026_branch_records',9492]])test(name+' CSV/TXT and coordinate identity',()=>{
 const csv=fs.readFileSync(path.join(folder,name+'.csv'),'utf8'),txt=fs.readFileSync(path.join(folder,name+'.txt'),'utf8'),d=C.importTable(csv);
 assert.deepEqual(C.readTable(csv),C.readTable(txt));assert.equal(d.rows.length,count);assert.ok(d.rows.every(r=>r.A===r.Z+r.N));assert.equal(new Set(d.rows.map(r=>r.id)).size,count);
});
test('NUBASE stable, limited and unknown half-lives stay distinct',()=>{
 const t=C.readTable(fs.readFileSync(path.join(folder,'NUBASE2026_all_state_columns.csv'),'utf8')),status=t.header.indexOf('half_life_status'),val=t.header.indexOf('Half-life [s]'),qual=t.header.indexOf('half_life_qualifier');
 assert.equal(t.rows.filter(r=>r[status]==='stable').length,251);assert.ok(t.rows.filter(r=>r[status]==='stable'||r[qual]).every(r=>r[val]===''));
});
test('branch parsing does not invent an uncertainty or convert a limit into a central value',()=>{
 assert.deepEqual(G.branchRecord('B-=0.000278 18'),['B-','=','0.000278','0.000018','','','']);
 assert.deepEqual(G.branchRecord('SF<7'),['SF','<','','','','7','']);
 assert.deepEqual(G.branchRecord('B+3p=0.029 +38-19'),['B+3p','=','', '', '', '', '']);
});
