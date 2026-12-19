const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const index=require('../static/data/massmodels-index.json');
for(const [id,count,iron] of [['bskg3',8485,-60230],['d1m',8323,-60127],['frdm12',9318,-60530],['hfb27',10175,-60112],['ws4',10237,-60424]]){
 test('RIPL-4 calculated atomic mass excess in keV · '+id,()=>{
  const entry=index.models['ripl4_'+id];
  const bytes=fs.readFileSync('static/data/'+entry.data_url);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),entry.payload_sha256);
  const {rows}=JSON.parse(bytes);
  assert.equal(rows.length,count);
  assert.equal(new Set(rows.map(([z,n])=>z+','+n)).size,count);
  assert.equal(rows.find(([z,n])=>z===26&&n===30)[2],iron);
  assert.ok(rows.every(([z,n,m,b])=>Number.isInteger(z)&&Number.isInteger(n)&&Number.isInteger(m)&&(b===null||Number.isInteger(b)&&Math.abs(b)<1000)));
  if(id==='hfb27')assert.equal(rows.filter(r=>r[3]===null).length,196);
 });
}
