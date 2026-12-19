const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../static/js/nuclide-chart.js'),'utf8');
function setup(){
 const slice=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
 const ctx=vm.createContext({precisionLanguage:'en',MAGIC:[2,8,20,28,50,82,126],PQ:{},localStorage:{getItem:()=>null,setItem(){}},panels:[],document:{querySelectorAll:()=>[],querySelector:()=>null},pq:{querySelector:()=>null},plotChain(){}});
 vm.runInContext(slice('  const valenceDefs =','  const EXPQ =')+slice('  const shellCodec=','  function shellDownload')+';globalThis.api={shellCodec,shellDefaults,presetPolicy,applyShellPolicy,shellCoordinateRows};',ctx);
 return ctx.api;
}
const normalize=x=>JSON.parse(JSON.stringify(x));
test('CSV and TXT closure policy round trips, stages strictly and rejects ambiguous input',()=>{
 const a=setup(),p=a.presetPolicy(2);
 for(const sep of [',','\t'])assert.deepEqual(normalize(a.shellCodec.parse(a.shellCodec.serialize(p,sep))),normalize(p));
 for(const raw of ['axis,closure\nZ,2\nN,','axis,closure\nZ,2\nZ,2\nN,8','axis,closure\nN,8\nN,2\nZ,2','axis,closure\nZ,0\nN,8','axis,closure\nZ,2\nN,351','axis,closure\nZ,2\nN,2.5','axis,closure\nX,2\nN,8','wrong,header\nZ,2\nN,8','axis,closure\nZ,2'])assert.throws(()=>a.shellCodec.parse(raw),raw);
});
test('counts preserve zero, ties, holes, signed particles and undefined beyond shell',()=>{
 const a=setup(),t=a.shellCoordinateRows('Z,N\n8,8\n5,5\n20,31\n83,127');
 const rows=t.rows.map(r=>Object.fromEntries(t.header.map((k,i)=>[k,r[i]])));
 assert.equal(rows[0].val_p_near,0);assert.equal(rows[0].val_casten,'');
 assert.equal(rows[1].val_p_particle,3);assert.equal(rows[1].val_p_hole,3);assert.equal(rows[1].val_p_signed,3);
 assert.equal(rows[2].val_n_signed,3);assert.equal(rows[3].val_p_particle,1);assert.equal(rows[3].val_n_near,'');
 assert.equal(rows[3].val_product,'');assert.equal(rows[0].basis,'coordinate-only; no measured masses');
});
test('candidate policy changes only after apply and report captures the active policy',()=>{
 const a=setup(),p=a.presetPolicy(2);let t=a.shellCoordinateRows('Z,N\n20,34');
 const lookup=(r,k)=>r.rows[0][r.header.indexOf(k)];
 assert.equal(lookup(t,'val_n_near'),6);a.applyShellPolicy(p);t=a.shellCoordinateRows('Z,N\n20,34');
 assert.equal(lookup(t,'val_n_near'),0);assert.match(lookup(t,'closure_N'),/32;34/);
 assert.throws(()=>a.applyShellPolicy({Z:[2],N:[8,2]}));assert.equal(lookup(a.shellCoordinateRows('Z,N\n20,34'),'val_n_near'),0);
});
test('coordinate import checks range and missing values; duplicate records are retained',()=>{
 const a=setup();for(const raw of ['Z,N\n0,8','Z,N\n119,8','Z,N\n8,351','Z,N\n8,','Z,N\n8,2.2','N,Z\n8,8'])assert.throws(()=>a.shellCodec.coordinates(raw),raw);
 assert.deepEqual(normalize(a.shellCodec.coordinates('Z\tN\n8\t0\n8\t0')),[[8,0],[8,0]]);
});
test('CoN installer no longer suppresses linked grid; Studio sessions retain both policies',()=>{
 const install=fs.readFileSync(require('node:path').join(__dirname,'../tools/CoN_PT_install.py'),'utf8'),studio=fs.readFileSync(require('node:path').join(__dirname,'../static/js/nuclear-3d-ui.js'),'utf8');
 assert.doesNotMatch(install,/\.nc-ptable[^\n{]*\{\s*display\s*:\s*none/);
 assert.match(source,/ptab\.onclick=e=>.*chooseElement/);assert.match(source,/picker\.onchange=\(\)=>chooseElement/);
 assert.match(studio,/\['shell_Z',shellPolicy.Z.join/);assert.match(studio,/\['shell_N',shellPolicy.N.join/);
 assert.match(studio,/savedShell=window.ZGShells.validate/);assert.match(studio,/window.ZGShells.apply\(savedShell,\{refresh:false\}\)/);
});

