const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const d=C.importTable('label,measurement_id,X [eV],X [eV]_sigma,Y [us],Y [us]_sigma,Colour [fm]\nA,a,1.250#,0.1,100,2,10\nB,b,2.50,0,200,?,\nC,c,2.50,.2,300,3,20\nD,d,-1.000,2,400,4,30\nE,e,,.3,500,5,40\nF,f,4,?,,6,50\nG,g,5,.5,600#,6,60\nH,h,.5,1,700,1,70');
const o={type:'xy',xKey:'c2',quantity:'c4',colourKey:'c6',xLabel:'X',xUnit:'eV'},get=(q={})=>C.prepareChain(d.rows,{...o,...q});
test('XY requires only its own numeric values and preserves exact source tokens',()=>{
 const p=get(),t=C.chainExportRows(p,'Y','us'),rows=C.readTable(C.chainDelimited(t)).rows.map(r=>Object.fromEntries(t.headers.map((h,i)=>[h,r[i]])));
 assert.equal(p.points.length,6);assert.equal(p.excluded.missing,2);assert.equal(p.excluded.coordinate,0);assert.equal(get({measured:true}).points.length,4);
 assert.equal(rows.find(r=>r.id==='d').x_value_raw,'-1.000');assert.equal(rows.find(r=>r.id==='a').x_value_raw,'1.250#');assert.equal(rows.find(r=>r.id==='b').x_sigma,'0');assert.equal(rows.find(r=>r.id==='b').sigma,'');assert.equal(rows.find(r=>r.id==='b').colour_value,'');assert.equal(rows.find(r=>r.id==='a').x_unit,'eV');assert.ok(!t.headers.includes('z_value'));
 assert.equal(C.prepareChain(C.importTable('X,Y\n1,2\n2,4\n3,6').rows,{type:'xy',xKey:'c0',quantity:'c1'}).points.length,3);
});
for(const w of [320,390,960,1440])test('Independent X/Y errors and domain invariance '+w,()=>{
 const p=get(),raw=JSON.stringify(p),o={quantityLabel:'Y',unit:'us',colourLabel:'Colour (fm)',errors:true,xErrors:true},a=R.buildChain(p,o,w,560),b=R.buildChain(p,{...o,xErrors:false},w,560),c=R.buildChain(p,{...o,errors:false},w,560),old=R.buildChain(p,{errors:false},w,560),log=R.buildChain(get({xScale:'log'}),o,w,560);
 assert.equal(a.rendered,6);assert.equal(a.xErrorBars,5);assert.equal(a.yErrorBars,5);assert.equal(b.xErrorBars,0);assert.equal(b.yErrorBars,5);assert.equal(c.xErrorBars,5);assert.equal(c.yErrorBars,0);assert.equal(old.errorBars,0);
 for(const q of [b,c]){assert.deepEqual(q.domains,a.domains);assert.deepEqual(q.colourBar,a.colourBar);}
 assert.equal(log.rendered,5);assert.equal(log.xErrorBars,3);assert.equal(log.skippedErrors,1);assert.equal(a.shapes.filter(q=>q.kind==='chainPoint'&&q.extrapolated).length,2);assert.equal(JSON.stringify(p),raw);assert.doesNotMatch(R.svg(log),/\b(?:NaN|Infinity|undefined)\b/);
});
test('both review-branch session formats migrate without changing scientific values',()=>{
 const prev={source:'ame',workspaceMode:'chain1d',chainType:'xy',chainX:'me',chainQuantity:'s2n',chainXMin:'-12',chainXMax:'20',chainErrors:'false'},q=C.migrateStudioChainSettings(prev);
 assert.equal(q.chainXColumn,'me');assert.equal(q.chainXYXMin,'-12');assert.equal(q.chainXYXMax,'20');assert.equal(q.chainXMin,undefined);assert.equal(q.chainXErrors,'false');assert.equal(q.chainQuantity,'s2n');assert.equal(prev.chainX,'me');
 const pub=C.sanitizePopupSettings({source:'ame',chainXErrors:false});assert.equal(pub.settings.chainXErrors,'false');assert.equal(C.sanitizePopupSettings({source:'local',chainXErrors:false}).settings.chainXErrors,undefined);
});