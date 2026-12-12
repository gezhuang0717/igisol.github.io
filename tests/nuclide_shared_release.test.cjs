const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/nuclide-chart/shared-release.json'),'utf8'));
test('shared nuclear chart release: every scientific asset has the expected Git blob identity',()=>{
 assert.equal(manifest.schema,'shared-nuclide-release-v1');
 assert.ok(Object.keys(manifest.files).length>=10);
 for(const [name,sha] of Object.entries(manifest.files)){
   assert.match(sha,/^[a-f0-9]{40}$/);
   const b=fs.readFileSync(path.join(root,name));
   const actual=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
   assert.equal(actual,sha,name+' drifted; synchronize the shared release across all three sites before changing the lock.');
 }
});
