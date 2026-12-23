const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const F=require('../static/js/ame-display-precision.js').formatDisplayPair;
const cases=[
 [['-57147.859','240.010'],'-57147.859(240010)','-57147.859 ± 240.010'],
 [['-57150','240'],'-57150(240)','-57150 ± 240'],
 [['-91525.979','0.006'],'-91525.979(6)','-91525.979 ± 0.006'],
 [['1.2','0.045'],'1.200(45)','1.2 ± 0.045'],
 [['12#34','0.1#'],'12.34#(10#)','12.34# ± 0.1#'],
 [['12500#','300#'],'12500#(300#)','12500# ± 300#'],
 [['10.0','0'],'10.0(0)','10.0 ± 0'],
 [['1.23e-8','4e-10'],'0.0000000123(4)','0.0000000123 ± 0.0000000004'],
 [['99.938649252','0.000257661'],'99.938649252(257661)','99.938649252 ± 0.000257661'],
 [['0','0'],'0(0)','0 ± 0'],
 [['-10',''],'-10(?)','-10 ± ?'],
 [['-10','*'],'-10(?)','-10 ± ?'],
 [['-10','-1'],'-10(?)','-10 ± ?'],
 [['0.1200'],'0.1200','0.1200'],
 [['*','*'],'—','—'],
 [['1','1e-90'],'1 ± 1e-90','1 ± 1e-90'],
];
for(const [p,paren,pm] of cases)test(JSON.stringify(p),()=>{
 const copy=JSON.stringify(p);
 assert.equal(F(p,'?',{notation:'parentheses'}),paren);
 assert.equal(F(p,'?',{notation:'plusminus'}),pm);
 assert.equal(JSON.stringify(p),copy);
});
test('hide and re-enable, exact numerical data preserved',()=>{const p=['-91525.979','0.006'];for(let i=0;i<3;i++){assert.equal(F(p,'?',{show:false}),'-91525.979');assert.equal(F(p,'?',{show:true,notation:'parentheses'}),'-91525.979(6)');assert.equal(F(p,'?',{show:true,notation:'plusminus'}),'-91525.979 ± 0.006');}});
test('all-source setting is outside imports and both controls synchronize',()=>{
 const js=fs.readFileSync('static/js/nuclide-chart.js','utf8'),html=fs.readFileSync('layouts/_shortcodes/nuclide-chart.html','utf8');
 assert.ok(html.indexOf('name="nc-mine-show-uncertainty"')<html.indexOf('name="nc-mine-text"'));
 assert.ok(html.includes('data-nc-global-show')&&html.includes('data-nc-global-notation'));
 assert.ok(js.includes('if(showErr&&p.e>0)')&&js.includes('if(showErr)for(const p of ps)')&&!js.includes("p.series!=='mine'||USER.showUncertainty"));
 assert.ok(js.includes('if(USER.typed)renderImportPreview(USER.typed);'));
 assert.ok(js.includes('draw();drawPlot();drawResidual();pointTable();'));
 assert.ok(js.includes('value=formatPlotMeasurement(p)')&&js.includes('escape(formatPlotMeasurement(p))'));
});

test('fresh chart requests rounded values with full precision fallback with parenthesized uncertainty',()=>{const js=fs.readFileSync('static/js/nuclide-chart.js','utf8'),html=fs.readFileSync('layouts/_shortcodes/nuclide-chart.html','utf8');assert.ok(js.includes("const DISPLAY={show:true,notation:'parentheses'}"));assert.ok(js.includes('requestPrecision(true)'));assert.ok(js.includes('precisionRounded=false'));assert.equal((html.match(/<option value="parentheses" selected>/g)||[]).length,2);assert.equal(F(['-57147.859','240.010']),'-57147.859 ± 240.010');assert.equal(F(['-57147.859','240.010'],'?',{notation:'parentheses'}),'-57147.859(240010)');assert.ok(js.includes("zgSetUncertaintyDisplay(true,'parentheses')"));});
