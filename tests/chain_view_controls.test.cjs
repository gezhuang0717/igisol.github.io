const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const CP=require('../static/js/chain-plot.js'),js=fs.readFileSync('static/js/nuclide-chart.js','utf8');
test('view summary counts every point as either in view or cut off',()=>{
 const pts=[{x:1,y:1,e:.001},{x:2,y:50,e:5},{x:9,y:1,e:null},{x:3,y:NaN},{x:2,y:2,e:1}];
 assert.deepEqual(CP.viewSummary(pts,{x0:0,x1:5,y0:0,y1:10},10,3),{total:4,inside:2,outside:2,small:1});
});
test('only values resting on an extrapolated evaluation entry are left out',()=>{
 assert.equal(CP.referenceExtrapolated({est:true,usesReference:true}),true);
 assert.equal(CP.referenceExtrapolated({est:false,usesReference:true}),false);
 assert.equal(CP.referenceExtrapolated({est:true,usesReference:false}),false);
 assert.equal(CP.referenceExtrapolated({est:true,series:'mine'}),false);
});
test('controls are created in script with twelve words in each language',()=>{
 const src=js.slice(js.indexOf('const chainWords=(')+17,js.indexOf('  const estControl='));
 for(const lang of ['zh','fi','de','ja','fr','en']){
  const words=Function('document','return '+src)({documentElement:{lang}});
  assert.equal(words.length,12,lang);assert.ok(words[0].includes('{e}')&&words[3].includes('{n}')&&words[3].includes('{t}'));
  for(const i of [4,5,6,7,8])assert.ok(words[i].includes('{n}'),lang+i);
 }
});
test('markers are painted after all lines and error bars; plain page scrolling does not zoom',()=>{
 const draw=js.slice(js.indexOf('  function drawPlot('),js.indexOf('  function drawResidual('));
 assert.ok(draw.indexOf('if(showErr)for(const p of ps)')<draw.indexOf('CP.paintMarker'));
 assert.equal(draw.match(/for\(const s of paintOrder\)/g).length,2);
 assert.match(js,/e\.ctrlKey\|\|e\.metaKey\|\|document\.activeElement===pc/);
});
