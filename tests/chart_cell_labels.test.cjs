const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('static/js/nuclide-chart.js','utf8');
const ctx={};vm.runInNewContext(src.slice(src.indexOf('  function cellLabelPlan('),src.indexOf('  function cellProperty(')),ctx);
const plan=(size,style)=>JSON.parse(JSON.stringify(ctx.cellLabelPlan(size,style,'100Sn','1 s','8 MeV')));
test('adaptive labels reveal selected property only at sufficient zoom',()=>{
 assert.deepEqual(plan(8,'adaptive'),[]);
 assert.deepEqual(plan(20,'adaptive').map(x=>x.text),['100Sn']);
 assert.deepEqual(plan(40,'adaptive').map(x=>x.text),['100Sn','1 s']);
 assert.deepEqual(plan(80,'adaptive').map(x=>x.text),['100Sn','1 s','8 MeV']);
 assert.deepEqual(plan(80,'identity').map(x=>x.text),['100Sn']);
 assert.deepEqual(plan(80,'standard').map(x=>x.text),['100Sn','1 s']);
});
test('numerical labels keep units, sign, zero and log conversion; unknown stays absent',()=>{
 assert.equal(ctx.formatCellValue(-91.23456,'MeV'),'-91.23 MeV');
 assert.equal(ctx.formatCellValue(0,'keV'),'0 keV');
 assert.equal(ctx.formatCellValue(2,'keV',true),'100 keV');
 assert.equal(ctx.formatCellValue(null,'MeV'),'');
});
test('renderer uses selected property, not unconditional mass excess',()=>{
 assert.match(src,/cellProperty\(r\)/);assert.doesNotMatch(src,/meText\(/);
 assert.match(src,/row\(cardT\.ame,/);assert.match(src,/'ME_keV'/);
});

test('mass labels preserve AME numeric precision, last digit uncertainty and flags',()=>{
 assert.equal(ctx.formatMassCell({v:-91525.979,e:.006}),'-91525.979(6) keV');
 assert.equal(ctx.formatMassCell({v:12500,e:300,est:true,sigmaEst:true}),'12500#(300#) keV');
 assert.equal(ctx.formatMassCell({v:0,e:0}),'0(0) keV');
 assert.equal(ctx.formatMassCell({v:123,e:null}),'123(?) keV');
 assert.equal(ctx.formatMassCell({v:10,e:1},'NUBASE2026'),'10(1) keV NUBASE2026');
 assert.equal(ctx.formatMassCell(null),'');
});
