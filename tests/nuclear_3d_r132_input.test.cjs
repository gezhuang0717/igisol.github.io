const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),W=require('../static/js/nuclear-studio-workspace.js');
test('real text inputs preserve tokens, alternate delimiters, and missing uncertainty',()=>{
 const raw='Z;N;value;sigma;note\n50;66;-2.000#;NA;"a,b"\n51;67;4;0;keep\n';
 const t=W.normalizeInput(raw);assert.equal(t.rows,2);assert.equal(t.columns,5);
 const d=C.importTable(t.text);assert.equal(d.rows[0].values.c2.v,-2);assert.equal(d.rows[0].values.c2.s,null);assert.equal(d.rows[0].values.c2.rawV,'-2.000#');assert.equal(d.rows[1].values.c2.s,0);assert.equal(C.readTable(t.text).rows[0][4],'a,b');
 const bare=W.normalizeInput('# lab note\n0 1 3\n0 2 4\n');assert.equal(bare.rows,2);assert.deepEqual(C.readTable(bare.text).header,['Column 1','Column 2','Column 3']);
 assert.throws(()=>W.normalizeInput('X,Y\n1,2,3'));assert.throws(()=>W.normalizeInput('text,comment\nfoo,bar'));assert.throws(()=>W.normalizeInput('value,sigma\n1,-2'));
 assert.equal(C.measurement('1','?').s,null);assert.equal(C.measurement('1','-2'),null);
});
test('chart My Data source includes all accepted rows, numeric columns and raw table metadata',()=>{
 const p={columns:['Z','N','state','measurement_id','value','sigma','Other [fm]','Other [fm]_sigma','comment'],valueColumns:['value','sigma','Other [fm]','Other [fm]_sigma'],errors:[{}],duplicates:0,rows:[
 {Z:50,N:66,state:'g',measurementId:'a',raw:{Z:'50',N:'66',state:'g',measurement_id:'a',value:'-2.000#',sigma:'0.20','Other [fm]':'4.50','Other [fm]_sigma':'0.02',comment:'note'},values:{value:-2,sigma:.2,'Other [fm]':4.5,'Other [fm]_sigma':.02}},
 {Z:50,N:66,state:'m',measurementId:'b',raw:{Z:'50',N:'66',state:'m',measurement_id:'b',value:'3',sigma:'?','Other [fm]':'5','Other [fm]_sigma':'?',comment:'other state'},values:{value:3,'Other [fm]':5}}]};
 const a={Z:50,N:66,state:'g',measurementId:'a',inputValue:-2,inputSigma:.2,estimated:true},b={Z:50,N:66,state:'m',measurementId:'b',inputValue:3,inputSigma:null};
 const typed={label:'Chart input',valueColumn:'value',sigmaColumn:'sigma',inputUnit:'keV',rows:[a]},d=W.chartInputDataset({parsed:p,typed,all:{rows:[a,b]}});
 assert.equal(d.rows.length,2);assert.equal(d.columns.length,7);assert.equal(d.rows[0].values['mine:0'].rawV,'-2.000#');assert.equal(d.rows[0].values['mine:2'].s,.02);assert.equal(d.rows[1].values['mine:0'].s,null);assert.equal(d.rows[1].state,'m');assert.equal(d.columns[3].unit,'keV');assert.equal(d.columns[5].unit,'fm');
 const t=W.sourceTable(d);assert.equal(t.rows.length,2);assert.equal(t.rows[0].at(-1),'note');assert.equal(t.rows[1].at(-1),'other state');
 const frozen=W.snapshot(d);assert.ok(C.readTable(frozen.text).header.includes('original_comment'));assert.equal(C.importTable(frozen.text).rows.length,2);
 assert.equal(W.chartInputDataset(null).rows.length,0);
});
test('bounded ZIP central directory and stored XLSX bytes are read without corruption',async()=>{
 const b=C.zipStore([['xl/workbook.xml','<workbook/>'],['xl/worksheets/sheet1.xml','<worksheet/>']]);
 const z=W.zipDirectory(b);assert.equal(z.entries.size,2);assert.equal(new TextDecoder().decode(await W.zipPart(z,'xl/workbook.xml')),'<workbook/>');
 const bad=b.slice();bad[z.entries.get('xl/workbook.xml').pos]^=1;await assert.rejects(W.zipPart(W.zipDirectory(bad),'xl/workbook.xml'),/checksum/);
 assert.throws(()=>W.zipDirectory(new Uint8Array([80,75])));assert.throws(()=>W.zipDirectory(C.zipStore([['../escape','x']])));
});
