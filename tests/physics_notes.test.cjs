const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=n=>fs.readFileSync(__dirname+'/../static/'+n,'utf8'),box={window:{}};vm.runInNewContext(read('js/physics-notes.js'),{window:box.window,document:{},Intl,Math,Map,Number,Object,Array,String,JSON,Infinity,NaN});
const {F,NOTES,SYM}=box.window.ZGPhysicsNotes,P=require('../static/js/periodic-table-core.js'),near=(a,b,r=1e-3)=>assert.ok(Math.abs(a/b-1)<r,`${a} ${b}`);
const LANGS=['en','zh','fi','de','ja','fr'],X=Object.fromEntries(LANGS.map(l=>[l,JSON.parse(read(`data/physics-notes-${l}.json`))]));
test('every note, step, symbol and label exists in all six languages, each in its own language',()=>{
 const src=read('js/physics-notes.js'),keys=[...src.matchAll(/W\.([a-z]+)/g)].map(x=>x[1]);
 for(const l of LANGS){for(const k of keys)assert.ok(X[l].w[k],`${l} ${k}`);
  for(const n of NOTES){const x=X[l].notes[n.id];assert.equal(x.s.length,n.f.length,`${l} ${n.id}`);assert.ok(x.t&&x.i&&x.l);for(const s of n.sym)assert.ok(X[l].sym[s]&&SYM[s],`${l} ${s}`);if(l!=='en')assert.notEqual(x.i,X.en.notes[n.id].i);}
  const all=JSON.stringify(X[l]);assert.equal(/[\u4e00-\u9fff]/.test(all),l==='zh'||l==='ja',l);if(l==='zh')assert.ok(!/[\u3040-\u30ff]/.test(all));}
});
test('functions of the notes: textbook values',()=>{
 const na=F.transfer(5.139,3.617);near(na.cost,1.522);near(na.cross,9.46,2e-3);near(F.ionic(2.23),0.712,2e-3);assert.deepEqual([...F.ratio(4,2)],[1,2]);assert.deepEqual([...F.ratio(3,2)],[2,3]);
 const cl=[[35,.758],[37,.242]],p=F.pattern([cl,cl]);near(p.get(70),.758**2);near(p.get(72),2*.758*.242);near([...p.values()].reduce((a,b)=>a+b),1);
 near(F.capture(132,'O2',300).langevin,5.8e-10,.02);near(F.capture(132,'H2O',300).rate,2.3e-9,.03);near(F.density(100,300),2.414e18,2e-3);
 near(F.centre(100,148,28.0061),15.91,1e-3);const t=F.penning(131.9172757,7,44000,1);near(t.plus+t.minus,t.nc,1e-12);near(t.plus**2+44000**2+t.minus**2,t.nc**2,1e-9);near(t.R,t.nc/.8,1e-12);
 near(F.sigma(132,1e5,1e4),5.2,.01);
});
test('laps of the note give the resolving power in the MR-TOF model',()=>{
 const n=F.laps(2e5,1,20,0,20),i=P.mrInstrument({total:n*20+1e-9+0.0001,lap:20,outside:0.0001,width:0.02,fromWidth:true});near(i.resolving,2e5,2e-3);assert.equal(n,400);
});
