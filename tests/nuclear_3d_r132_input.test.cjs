const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js');
test('file input round trip: encodings, separator, raw flags and spreadsheet archive',async()=>{
 const raw='X;Y;Y_sigma;comment\n1;2.500#;0.2;synthetic\n2;4;;unknown\n';
 const t=W.inputDraft(raw);assert.equal(t.count,2);assert.equal(t.rows[0].values.c1.v,2.5);assert.equal(t.rows[0].values.c1.s,.2);assert.equal(t.rows[0].values.c1.estimated,true);assert.equal(t.rows[1].values.c1.s,null);
 assert.equal(W.decodeInputText(Buffer.from('\ufeff'+raw,'utf16le')),raw);assert.equal(W.decodeInputText(Buffer.from(raw)),raw);
 const archive=C.xlsx([['X','Y','comment'],['1.250#','2','原始'],['3','4','']]),entries=await W.zipInputEntries(archive);
 assert.match(new TextDecoder().decode(entries.get('xl/worksheets/sheet1.xml')),/1\.250#/);assert.match(new TextDecoder().decode(entries.get('xl/worksheets/sheet1.xml')),/原始/);
 await assert.rejects(W.zipInputEntries(new Uint8Array([80,75,0,0])));
 const corrupted=archive.slice();corrupted[70]^=1;await assert.rejects(W.zipInputEntries(corrupted));
});
test('all teaching examples are valid and explicit, preserve all rows',()=>{for(const e of Object.values(W.inputExamples)){const t=W.inputDraft(e.text);assert.ok(t.count>=3);assert.ok(e.title.includes('synthetic'));assert.equal(t.rows.length,C.readTable(e.text).rows.length);}});
test('chart My Data copies original fields, distinct states and adapted uncertainty',()=>{
 const parsed={columns:['Z','N','state','measurement_id','value','sigma','comment'],valueColumns:['value','sigma'],rows:[{Z:28,N:50,state:'g',measurementId:'a',raw:{Z:'28',N:'50',state:'g',measurement_id:'a',value:'2.500#',sigma:'0.2',comment:'original'}},{Z:28,N:50,state:'m',measurementId:'b',raw:{Z:'28',N:'50',state:'m',measurement_id:'b',value:'3',sigma:'',comment:'unknown'}}]};
 const typed={valueColumn:'value',sigmaColumn:'sigma',inputUnit:'keV',label:'test'},all={rows:[{Z:28,N:50,state:'g',measurementId:'a',inputValue:2.5,inputSigma:.2,estimated:true},{Z:28,N:50,state:'m',measurementId:'b',inputValue:3,inputSigma:null}]};
 const d=W.chartInputDataset(parsed,typed,all),t=W.sourceTable(d);assert.equal(t.rows.length,2);assert.ok(t.header.includes('comment'));assert.deepEqual(d.rows.map(r=>r.state),['g','m']);assert.equal(C.field(d.rows[0],d.preferredObservable).v,2.5);assert.equal(C.field(d.rows[0],d.preferredObservable).s,.2);assert.equal(C.field(d.rows[1],d.preferredObservable).s,null);assert.equal(W.chartInputDataset(null,null,null),null);
});
