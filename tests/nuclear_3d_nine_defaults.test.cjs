const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const C=require('../static/js/nuclear-3d-core.js'),R=require('../static/js/nuclear-3d-render.js');
const ui=fs.readFileSync(path.join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8');
test('new and reset 3D and numeric 1D defaults are nine divided chart colours',()=>{
 assert.doesNotThrow(()=>new Function(ui));
 assert.match(ui,/const colourDefaults=\{classMethod:'equal',classCount:'9'/);
 assert.match(ui,/const chainColourDefaults=\{chainColourPalette:'con-rainbow',chainColourMethod:'equal',chainColourCount:9/);
 assert.ok(ui.includes("set('classMethod',q.edges.length?'manual':'continuous')"));
 assert.ok(ui.includes("config.classMethod==='manual'&&config.classColours.trim()"));
});
const d=C.importTable('Z,N,A,value\n28,50,78,0\n28,51,79,8\n28,52,80,16\n29,50,79,4');
const p=C.prepare(d.rows,{keys:['c1','c0','c3']});
const opts={colourOptions:{method:'equal',count:9},palette:'con-rainbow',integerAxes:[true,true,false],binMode:'unit'};
for(const mode of ['scatter','heat-value','heat-count','hist3d','surface'])test('nine exact swatches: '+mode,()=>{
 const s=R.build(p,{...opts,mode,plane:mode.startsWith('heat')?'xy':'3d',histMetric:'mean'});
 const t=R.colourBarTable(s.colourBar);
 assert.equal(t.rows.length,9);assert.equal(s.colourBar.mapping.method,'equal');
 const hex=t.headers.indexOf('colour_hex');assert.equal(new Set(t.rows.map(r=>r[hex])).size,9);
 assert.deepEqual(t.rows.map(r=>r[hex]),Array.from({length:9},(_,i)=>C.cssColourHex('hsl('+((1-i/8)*270)+',85%,52%)')));
 assert.doesNotMatch(R.svg(s),/\b(?:NaN|Infinity|undefined)\b/);
});
test('precision bins retain the exact open tails and inclusive upper edges',()=>{
 const edges=[.1,1,2,5,10,50,100,200],values=[0,.1,.100001,1,2,5,10,50,100,200,200.1,null];
 const m=C.colourMapping(values,{method:'manual',edges});
 assert.deepEqual(m.counts,[2,2,1,1,1,1,1,1,1]);assert.equal(m.missing,1);
 for(let i=0;i<edges.length;i++)assert.equal(C.classIndex(edges[i],edges),i);
 assert.equal(C.classIndex(200.1,edges),8);
 assert.equal(C.colourMapping(values,{method:'continuous'}).edges.length,0);
});
test('quality map presets preserve categories and do not apply keV boundaries to other units',()=>{
 assert.ok(ui.includes("mode==='sigma'&&z.unit==='keV'"));
 assert.ok(ui.includes("'0.1, 1, 2, 5, 10, 50, 100, 200'"));
 assert.ok(ui.includes("mode==='present'?'0.5':'0.5, 1.5, 2.5'"));
 const map=C.colourMapping([0,1,2,3],{method:'manual',edges:[.5,1.5,2.5]});
 assert.deepEqual(map.counts,[1,1,1,1]);
});
test('1D numerical colour uses nine classes; raw points remain identical',()=>{
 const q=C.importTable('Z,N,A,value,other\n28,50,78,0,10\n28,51,79,8,20\n28,52,80,16,30');
 const chain=C.prepareChain(q.rows,{type:'isotope',fixed:28,quantity:'c3',colourKey:'c4'}),raw=JSON.stringify(chain);
 const s=R.buildChain(chain,{numericPalette:'con-rainbow',colourConfig:{method:'equal',count:9}});
 assert.equal(R.colourBarTable(s.colourBar).rows.length,9);assert.equal(JSON.stringify(chain),raw);
});
