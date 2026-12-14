const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
// Independently calculated from HSL(270*(1-i/8),85%,52%) via Python colorsys.
const colors=["#851ded","#1d2aed","#1d9fed","#1dedc6","#1ded51","#5eed1d","#d3ed1d","#ed921d","#ed1d1d"];
test('original nine CoN colours: exact CSS conversion, inclusive edges and missing data',()=>{
 for(const [h,hex] of [[0,'#ff0000'],[120,'#00ff00'],[240,'#0000ff']])assert.equal(C.cssColourHex('hsl('+h+',100%,50%)'),hex);
 const q=C.colourMapping([0,1,2,3,4,5,6,7,8,9,NaN],{method:'equal',count:9});assert.equal(q.edges.length,8);assert.equal(q.missing,1);assert.deepEqual(colors.map((_,i)=>C.classColour(q,i,'con-rainbow')),colors);
 const p=C.colourMapping([.1,1,2,5,10,50,100,200,201,NaN],{method:'manual',edges:[.1,1,2,5,10,50,100,200],colours:colors});assert.deepEqual(p.counts,Array(9).fill(1));assert.equal(C.mappedColor(200,p),colors[7]);assert.equal(C.mappedColor(200.01,p),colors[8]);
});
test('nine swatches agree with the rendered colour bar and export',()=>{
 const p=C.prepare(C.importTable('Z,N,value\n'+Array.from({length:10},(_,i)=>'50,'+(60+i)+','+i).join('\n')).rows,{keys:['c0','c1','c2']});const t=R.colourBarTable(R.build(p,{colourOptions:{method:'equal',count:9},palette:'con-rainbow'}).colourBar);assert.equal(t.rows.length,9);assert.deepEqual(t.rows.map(r=>r[t.headers.indexOf('colour_hex')]),colors);
});
test('fresh Studio and numeric chain settings use divided colours, continuous remains explicit',()=>{const s=fs.readFileSync(require.resolve('../static/js/nuclear-3d-ui.js'),'utf8');assert.match(s,/const colourDefaults=\{classMethod:'equal',classCount:'9'/);assert.match(s,/chainColourPalette:'con-rainbow',chainColourMethod:'equal',chainColourCount:9/);assert.match(s,/else set\('classMethod','continuous'\);/);});
