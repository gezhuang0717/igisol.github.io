const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const CP=require('../static/js/chain-plot.js');
const points=[{styleKey:'ame',y:1},{styleKey:'loaded:A',y:2},{styleKey:'loaded:B',y:3},{styleKey:'frdm',y:4}];const series=points.map(p=>({key:p.styleKey}));
test('legend toggles each actual series independently without mutating scientific rows',()=>{const v=CP.createSeriesVisibility();const before=JSON.stringify(points);assert.deepEqual(v.points(points),points);v.set('loaded:A',false);assert.equal(v.shown('loaded:B'),true);assert.deepEqual(v.points(points),[points[0],points[2],points[3]]);assert.equal(JSON.stringify(points),before);});
test('hide all, restore one, restore all; hidden entries survive redraw',()=>{const v=CP.createSeriesVisibility();v.all(series,false);assert.deepEqual(v.points(points),[]);assert.deepEqual(v.series(series),[]);assert.equal(v.shown('new-study'),true);v.set('frdm',true);assert.deepEqual(v.points(points),[points[3]]);v.all(series,true);assert.deepEqual(v.points(points),points);});
test('display-only integrations cover main plot, residual, bands, hover and CSV',()=>{const src=fs.readFileSync(path.join(__dirname,'../static/js/nuclide-chart.js'),'utf8');new Function(src);for(const token of ['data-chain-series-visibility','CP.experimentalBands(shownPoints(points))','paintOrder=shownSeries()','shownSeries().filter(s=>s.id!==','CP.nearest(shownPoints(residualPts)','CP.nearest(shownPoints(modPts','visible_in_axis\',\'series_visible','chainVisibility.shown(p.styleKey)','syncChainLegend(true)'])assert.ok(src.includes(token),token);});

test('reference visibility never removes hybrid data or changes missing uncertainties',()=>{const v=CP.createSeriesVisibility();const p=[{styleKey:'ame',y:1,e:0.1},{styleKey:'hybrid:A',y:2,e:0.2},{styleKey:'frdm2012',y:3,e:null}];const prior=JSON.stringify(p);v.set('ame',false);assert.deepEqual(v.points(p),p.slice(1));assert.equal(JSON.stringify(p),prior);assert.equal(v.shown('hybrid:A'),true);assert.equal(v.points(p)[1].e,null);});

test('encoded Unicode keys round-trip in actual CSV and TXT sessions; older sessions restore all',()=>{
 const TD=require('../static/js/chart-typed-data.js');
 const visibility=CP.createSeriesVisibility(),label='loaded:新测量 α;β 🚀',other='loaded:second';
 const rows=[{styleKey:'ame',y:1},{styleKey:label,y:2},{styleKey:other,y:3}];
 visibility.set(label,false);
 const key=CP.legendKey(label);
 assert.match(key,/^legend:(?:[0-9a-f]{4})+$/);assert.notEqual(key,CP.legendKey(other));
 for(const format of ['csv','txt']){
   const raw=TD.portableDelimited('Z,N,value\n50,66,1',{quantity:'custom'},{ame:true,...visibility.snapshot()},format);
   const restored=CP.createSeriesVisibility(TD.restore(raw).series);
   assert.equal(restored.shown(label),false);assert.equal(restored.shown(other),true);
   assert.deepEqual(restored.points(rows),[rows[0],rows[2]]);
   restored.restore({ame:false,'legend:bad':false});assert.deepEqual(restored.points(rows),rows);
 }
 assert.deepEqual(visibility.snapshot(),{[key]:false});assert.equal(rows.length,3);
});
