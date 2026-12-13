const test=require('node:test'),assert=require('node:assert/strict');const C=require('../static/js/nuclear-3d-core.js');
test('manual windows are independent and unchecked ignores remembered values',()=>{
 assert.deepEqual(C.rangeLimits(false,'100','-100'),[null,null]);assert.deepEqual(C.rangeLimits(false,'invalid','3'),[null,null]);
 assert.deepEqual(C.rangeLimits(true,'0','3'),[0,3]);assert.deepEqual(C.rangeLimits(true,'','3'),[null,3]);assert.deepEqual(C.rangeLimits(true,'-2',''),[-2,null]);assert.throws(()=>C.rangeLimits(true,'9','2'));assert.throws(()=>C.rangeLimits(true,'bad','2'));
 const d=C.importTable('X,Y,Z\n1,2,3\n2,3,4\n3,4,5');
 const prep=(f,g,h)=>C.prepare(d.rows,{keys:['c0','c1','c2'],limits:[C.rangeLimits(f,'2','3'),C.rangeLimits(g,'','3'),C.rangeLimits(h,'4','5')]});
 assert.equal(prep(false,false,false).points.length,3);assert.equal(prep(true,false,false).points.length,2);assert.equal(prep(false,true,false).points.length,2);assert.equal(prep(false,false,true).points.length,2);assert.equal(prep(true,true,true).points.length,1);
 const xy=C.prepareChain(d.rows,{type:'xy',xKey:'c0',quantity:'c1',xMin:C.rangeLimits(false,2,3)[0],yMax:C.rangeLimits(true,'',3)[1]});assert.equal(xy.points.length,2);
});
test('old sessions infer ranges while explicit false survives',()=>{
 let m=C.migrateAxisRangeSettings({xmin:'2',ymax:'0',zmin:'',rangeX:'false',chainXYXMax:'3',chainRangeY:false});
 assert.equal(m.rangeX,'false');assert.equal(m.rangeY,true);assert.equal(m.rangeZ,false);assert.equal(m.chainRangeXYX,true);assert.equal(m.chainRangeY,false);assert.equal(m.chainRangeX,false);
 assert.equal(C.sanitizePopupSettings({source:'ame',rangeX:false,chainRangeXYX:true}).settings.rangeX,'false');
 assert.equal(C.sanitizePopupSettings({source:'ame',rangeX:false,chainRangeXYX:true}).settings.chainRangeXYX,'true');
});
